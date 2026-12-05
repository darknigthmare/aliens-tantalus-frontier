"""Join two native reload receipts without reducing the requested coverage.

This verifies receipt coverage and identity. The browser pilot owns the actual
input, ammunition, contact, pause and persistence assertions.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re

FEEDS = frozenset(['box', 'drum', 'tank', 'tube', 'single', 'cell', 'cylinder', 'belt'])
LOADS = frozenset(['tactical', 'empty'])
RESULTS = frozenset(['normal', 'success', 'perfect', 'failed'])


def require(condition, label):
    if not condition:
        raise ValueError(label)


def exact_set(value, expected, label):
    require(isinstance(value, list) and all(isinstance(x, str) for x in value)
            and len(value) == len(set(value)) and set(value) == set(expected), label)


def verify_reload_coverage(reports, source):
    require(isinstance(source, str) and re.fullmatch(r'[a-f0-9]{40}', source), 'Invalid expected source')
    require(isinstance(reports, list) and len(reports) == 2, 'Exactly two receipts required')
    identity = None
    all_feeds, accepted_matrix, probes, resumes = set(), set(), set(), set()
    checks = captures = attempts = 0
    for report in reports:
        require(isinstance(report, dict) and report.get('status') == 'passed'
                and report.get('stage') == 'after', 'Unsuccessful native receipt')
        current = report.get('identityBefore')
        require(isinstance(current, dict) and current == report.get('identityAfter')
                and current.get('sourceCommit') == source
                and isinstance(current.get('buildId'), str) and current['buildId']
                and isinstance(current.get('buildInfoSha256'), str)
                and re.fullmatch(r'[a-f0-9]{64}', current['buildInfoSha256']), 'Invalid or changing build identity')
        if identity is None:
            identity = current
        require(identity == current, 'Shards used different served builds')
        require(all(report.get(key) == [] for key in ['pageErrors', 'httpErrors', 'requestFailures']),
                'Browser or network error in native receipt')
        for key in ['checks', 'captures']:
            require(isinstance(report.get(key), list) and report[key], 'Missing native ' + key)
        checks += len(report['checks'])
        captures += len(report['captures'])
        requested = report.get('requestedMatrix')
        require(isinstance(requested, dict), 'Missing requested matrix')
        feeds = requested.get('feeds')
        require(isinstance(feeds, list) and feeds and all(isinstance(x, str) and x in FEEDS for x in feeds)
                and len(feeds) == len(set(feeds)) and not all_feeds.intersection(feeds), 'Overlapping or invalid feed partitions')
        all_feeds.update(feeds)
        exact_set(requested.get('loads'), LOADS, 'Incomplete load coverage')
        exact_set(requested.get('results'), RESULTS, 'Incomplete timing coverage')
        expected = {(feed, load, result) for feed in feeds for load in LOADS for result in RESULTS}
        expected_probes = {('single-native', 'empty', result) for result in ['normal', 'perfect']} if 'single' in feeds else set()
        exact_set(report.get('nativeSingleProbeResults'), ['normal', 'perfect'] if expected_probes else [], 'Missing native single probes')
        seen, won, attempted_ids = {}, set(), set()
        cases = report.get('cases')
        require(isinstance(cases, list) and cases, 'Missing native cases')
        for case in cases:
            require(isinstance(case, dict), 'Malformed native case')
            key = (case.get('feed'), case.get('load'), case.get('requested'))
            scope = case.get('scope')
            require((scope == 'matrix' and key in expected)
                    or (scope == 'native-single-empty' and key in expected_probes), 'Unexpected native case')
            label = case.get('id')
            require(isinstance(label, str) and label not in attempted_ids, 'Duplicated attempt')
            attempted_ids.add(label)
            require(type(case.get('accepted')) is bool and case.get('actual') in RESULTS
                    and case['accepted'] == (case['actual'] == case['requested']), 'Inconsistent accepted result')
            seen[key] = seen.get(key, 0) + 1
            require(seen[key] <= 4, 'Timing retry budget exceeded')
            if case['accepted']:
                require(key not in won, 'Duplicated accepted combination')
                won.add(key)
                (accepted_matrix if scope == 'matrix' else probes).add(key)
        require(won == expected | expected_probes, 'Missing completed combinations')
        attempts += len(cases)
        native_resumes = report.get('nativeResumes', {})
        require(isinstance(native_resumes, dict) and set(native_resumes) == set(feeds).intersection(['box', 'tank']),
                'Missing or unexpected native resume')
        for feed, receipt in native_resumes.items():
            require(feed not in resumes and isinstance(receipt, dict)
                    and isinstance(receipt.get('saved'), dict) and isinstance(receipt.get('resumed'), dict), 'Malformed native resume')
            resumes.add(feed)
    require(all_feeds == FEEDS and len(accepted_matrix) == 64 and len(probes) == 2
            and resumes == {'box', 'tank'}, 'Incomplete combined native coverage')
    return {'status': 'passed', 'identity': identity, 'matrixCells': 64, 'nativeSingleEmptyProbes': 2,
            'nativeResumes': sorted(resumes), 'acceptedObservations': 66, 'timingAttempts': attempts,
            'positiveChecks': checks, 'captures': captures, 'executions': 2}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--reports', nargs=2, type=Path, required=True)
    parser.add_argument('--source', required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    repo = Path(__file__).resolve().parents[1]
    output = args.output.resolve()
    if output == repo or repo in output.parents:
        parser.error('Evidence must stay outside the source tree')
    output.parent.mkdir(parents=True, exist_ok=True)
    try:
        raw = [path.read_bytes() for path in args.reports]
        result = verify_reload_coverage([json.loads(blob) for blob in raw], args.source)
        result['receiptSha256'] = [hashlib.sha256(blob).hexdigest() for blob in raw]
    except (OSError, ValueError, TypeError, KeyError) as error:
        result = {'status': 'failed', 'phase': 'combined-native-reload-coverage', 'error': str(error)}
    output.write_text(json.dumps(result, indent=2) + '\n')
    print(json.dumps(result))
    return 0 if result['status'] == 'passed' else 1


if __name__ == '__main__':
    raise SystemExit(main())
