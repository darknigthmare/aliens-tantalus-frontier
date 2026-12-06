export const DATA = {
  "id": "mire-out-of-shadows",
  "version": "0.10.0",
  "title": "ALIEN — OUT OF THE SHADOWS",
  "subtitle": "OUT OF THE DEPTHS",
  "saveKey": "atf:mire:out-of-shadows:v1",
  "sourceStatus": "unofficial-adaptation-prototype",
  "rooms": [
    {
      "id": "bridge",
      "name": "Marion bridge",
      "zone": "marion",
      "style": "ship",
      "mode": "depth",
      "width": 2160,
      "depth": 180,
      "deck": "A-01",
      "motif": "nav",
      "description": "Large orbital bay, consoles facing the planet, raised command behind a usable walkway.",
      "sourceStatus": "original-layout",
      "ambient": "amb_ship",
      "props": [
        {
          "id": "bridge:prop:0",
          "type": "terminal",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "bridge:prop:1",
          "type": "chair",
          "x": 670,
          "y": 150,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "bridge:prop:2",
          "type": "console",
          "x": 994,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "bridge:prop:3",
          "type": "locker",
          "x": 1339,
          "y": 160,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "bridge:prop:4",
          "type": "console",
          "x": 1642,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "bridge:prop:5",
          "type": "bench",
          "x": 1835,
          "y": 145,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "bridge:dressing:0",
          "type": "cable",
          "x": 415,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "bridge:dressing:1",
          "type": "vent",
          "x": 825,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "bridge:dressing:2",
          "type": "extinguisher",
          "x": 1505,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "bridge:dressing:3",
          "type": "strap",
          "x": 1950,
          "y": 166,
          "scale": 1,
          "solid": false,
          "variant": 3
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 518,
          "y": 88
        },
        {
          "id": "b",
          "x": 1188,
          "y": 88
        },
        {
          "id": "c",
          "x": 1771,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e01:bridge",
          "edge": "e01",
          "target": "comms",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e02:bridge",
          "edge": "e02",
          "target": "junction",
          "kind": "door",
          "x": 2070,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.42,
        "pools": [
          {
            "x": 475,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1577,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e01:bridge:return:-1",
          "portal": "e01:bridge",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e01:bridge:return:1",
          "portal": "e01:bridge",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e02:bridge:return:-1",
          "portal": "e02:bridge",
          "x": 2000,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e02:bridge:return:1",
          "portal": "e02:bridge",
          "x": 2128,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "comms",
      "name": "Communications relay",
      "zone": "marion",
      "style": "ship",
      "mode": "profile",
      "width": 1680,
      "depth": 180,
      "deck": "A-02",
      "motif": "signal",
      "description": "Severed antenna visible through the bay. The racks line the wall; the central path stays clear.",
      "sourceStatus": "original-layout",
      "ambient": "amb_ship",
      "props": [
        {
          "id": "comms:prop:0",
          "type": "rack",
          "x": 330,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "comms:prop:1",
          "type": "terminal",
          "x": 521,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "comms:prop:2",
          "type": "cable",
          "x": 773,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "comms:prop:3",
          "type": "locker",
          "x": 1042,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "comms:prop:4",
          "type": "rack",
          "x": 1277,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "comms:prop:5",
          "type": "toolcart",
          "x": 1355,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "comms:dressing:0",
          "type": "vent",
          "x": 690,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "comms:dressing:1",
          "type": "cable",
          "x": 1120,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "v03-comms-0",
          "type": "serviceHatch",
          "x": 1300,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 0,
          "purpose": "Wall dressing; not presented as a usable passage."
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 403,
          "y": 88
        },
        {
          "id": "b",
          "x": 924,
          "y": 88
        },
        {
          "id": "c",
          "x": 1378,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e01:comms",
          "edge": "e01",
          "target": "bridge",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.42,
        "pools": [
          {
            "x": 370,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1226,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e01:comms:return:-1",
          "portal": "e01:comms",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e01:comms:return:1",
          "portal": "e01:comms",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "junction",
      "name": "Crew walkway",
      "zone": "marion",
      "style": "ship",
      "mode": "depth",
      "width": 2460,
      "depth": 180,
      "deck": "A-03",
      "motif": "spine",
      "description": "Three back accesses lead to different rooms. The pipes follow the bulkheads and don't cross the doors.",
      "sourceStatus": "original-layout",
      "ambient": "amb_ship",
      "props": [
        {
          "id": "junction:prop:0",
          "type": "locker",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "junction:prop:1",
          "type": "bench",
          "x": 763,
          "y": 150,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "junction:prop:2",
          "type": "pipe",
          "x": 1132,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "junction:prop:3",
          "type": "crate",
          "x": 1525,
          "y": 160,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "junction:prop:4",
          "type": "vent",
          "x": 1870,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "junction:prop:5",
          "type": "extinguisher",
          "x": 2135,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "junction:dressing:0",
          "type": "cable",
          "x": 940,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "junction:dressing:1",
          "type": "strap",
          "x": 1740,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "junction:dressing:2",
          "type": "pallet",
          "x": 2070,
          "y": 164,
          "scale": 1,
          "solid": false,
          "variant": 2
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 590,
          "y": 88
        },
        {
          "id": "b",
          "x": 1353,
          "y": 88
        },
        {
          "id": "c",
          "x": 2017,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e02:junction",
          "edge": "e02",
          "target": "bridge",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e03:junction",
          "edge": "e03",
          "target": "engineering",
          "kind": "door",
          "x": 2370,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e04:junction",
          "edge": "e04",
          "target": "medical",
          "kind": "door",
          "x": 861,
          "y": 5,
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e05:junction",
          "edge": "e05",
          "target": "airlock",
          "kind": "door",
          "x": 1304,
          "y": 5,
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "oth-annex-rec-0:a",
          "edge": "oth-annex-rec-0",
          "target": "rec",
          "x": 1697,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.42,
        "pools": [
          {
            "x": 541,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1796,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e02:junction:return:-1",
          "portal": "e02:junction",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e02:junction:return:1",
          "portal": "e02:junction",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e03:junction:return:-1",
          "portal": "e03:junction",
          "x": 2300,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e03:junction:return:1",
          "portal": "e03:junction",
          "x": 2428,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-rec-0:a:return:-1",
          "portal": "oth-annex-rec-0:a",
          "x": 1627,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-rec-0:a:return:1",
          "portal": "oth-annex-rec-0:a",
          "x": 1755,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "engineering",
      "name": "Power distribution",
      "zone": "marion",
      "style": "industrial",
      "mode": "depth",
      "width": 2520,
      "depth": 180,
      "deck": "B-01",
      "motif": "power",
      "description": "Power bus on the left, exchangers on the right, valves under the pipes. Two passages go round the machines.",
      "sourceStatus": "original-layout",
      "ambient": "amb_industrial",
      "props": [
        {
          "id": "engineering:prop:0",
          "type": "generator",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "engineering:prop:1",
          "type": "pipe",
          "x": 781,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "engineering:prop:2",
          "type": "valve",
          "x": 1159,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "engineering:prop:3",
          "type": "crate",
          "x": 1562,
          "y": 160,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "engineering:prop:4",
          "type": "toolcart",
          "x": 1915,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "engineering:prop:5",
          "type": "terminal",
          "x": 2195,
          "y": 145,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "engineering:dressing:0",
          "type": "cable",
          "x": 550,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "engineering:dressing:1",
          "type": "vent",
          "x": 970,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "engineering:dressing:2",
          "type": "pallet",
          "x": 1740,
          "y": 164,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "v03-engineering-0",
          "type": "cableSpool",
          "x": 930,
          "y": 153,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Technical store reserved for human quarters."
        },
        {
          "id": "v03-engineering-1",
          "type": "serviceHatch",
          "x": 2180,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 0,
          "purpose": "Wall dressing; not presented as a usable passage."
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 605,
          "y": 88
        },
        {
          "id": "b",
          "x": 1386,
          "y": 88
        },
        {
          "id": "c",
          "x": 2066,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e03:engineering",
          "edge": "e03",
          "target": "junction",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e08:engineering",
          "edge": "e08",
          "target": "workshop",
          "kind": "door",
          "x": 2430,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e09:engineering",
          "edge": "e09",
          "target": "server",
          "kind": "door",
          "x": 882,
          "y": 5,
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "oth-annex-maintenance-0:a",
          "edge": "oth-annex-maintenance-0",
          "target": "maintenance",
          "x": 1738,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.34,
        "pools": [
          {
            "x": 554,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1840,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e03:engineering:return:-1",
          "portal": "e03:engineering",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e03:engineering:return:1",
          "portal": "e03:engineering",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e08:engineering:return:-1",
          "portal": "e08:engineering",
          "x": 2360,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e08:engineering:return:1",
          "portal": "e08:engineering",
          "x": 2488,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-maintenance-0:a:return:-1",
          "portal": "oth-annex-maintenance-0:a",
          "x": 1668,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-maintenance-0:a:return:1",
          "portal": "oth-annex-maintenance-0:a",
          "x": 1796,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "airlock",
      "name": "Containment airlock",
      "zone": "marion",
      "style": "industrial",
      "mode": "profile",
      "width": 1700,
      "depth": 180,
      "deck": "B-02",
      "motif": "seal",
      "description": "Two sealed doors frame a purge zone. A porthole lets you read the state of the next compartment.",
      "sourceStatus": "original-layout",
      "ambient": "amb_industrial",
      "props": [
        {
          "id": "airlock:prop:0",
          "type": "valve",
          "x": 330,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "airlock:prop:1",
          "type": "extinguisher",
          "x": 527,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "airlock:prop:2",
          "type": "terminal",
          "x": 782,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "airlock:prop:3",
          "type": "pipe",
          "x": 1054,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "airlock:prop:4",
          "type": "locker",
          "x": 1292,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "airlock:prop:5",
          "type": "vent",
          "x": 1375,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 408,
          "y": 88
        },
        {
          "id": "b",
          "x": 935,
          "y": 88
        },
        {
          "id": "c",
          "x": 1394,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e05:airlock",
          "edge": "e05",
          "target": "junction",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e06:airlock",
          "edge": "e06",
          "target": "hangar",
          "kind": "door",
          "x": 1610,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.34,
        "pools": [
          {
            "x": 374,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1241,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e05:airlock:return:-1",
          "portal": "e05:airlock",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e05:airlock:return:1",
          "portal": "e05:airlock",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e06:airlock:return:-1",
          "portal": "e06:airlock",
          "x": 1540,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e06:airlock:return:1",
          "portal": "e06:airlock",
          "x": 1668,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "hangar",
      "name": "Shuttle hangar",
      "zone": "marion",
      "style": "hangar",
      "mode": "depth",
      "width": 2860,
      "depth": 180,
      "deck": "C-01",
      "motif": "cargo",
      "description": "Volume with three usable strips. Hanging hoist, loading bays and shuttle in the background outside collision.",
      "sourceStatus": "original-layout",
      "ambient": "amb_hangar",
      "props": [
        {
          "id": "hangar:prop:0",
          "type": "pallet",
          "x": 330,
          "y": 150,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "hangar:prop:1",
          "type": "crate",
          "x": 887,
          "y": 150,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "hangar:prop:2",
          "type": "forklift",
          "x": 1316,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "hangar:prop:3",
          "type": "barrel",
          "x": 1773,
          "y": 160,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "hangar:prop:4",
          "type": "crate",
          "x": 2174,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "hangar:prop:5",
          "type": "toolcart",
          "x": 2535,
          "y": 145,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "hangar:dressing:0",
          "type": "strap",
          "x": 440,
          "y": 166,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "hangar:dressing:1",
          "type": "cable",
          "x": 1010,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "hangar:dressing:2",
          "type": "pallet",
          "x": 1450,
          "y": 166,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "hangar:dressing:3",
          "type": "extinguisher",
          "x": 2400,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 3
        },
        {
          "id": "v03-hangar-0",
          "type": "cableSpool",
          "x": 1970,
          "y": 148,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Technical store reserved for human quarters."
        },
        {
          "id": "v03-hangar-1",
          "type": "serviceHatch",
          "x": 640,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 0,
          "purpose": "Wall dressing; not presented as a usable passage."
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 686,
          "y": 88
        },
        {
          "id": "b",
          "x": 1573,
          "y": 88
        },
        {
          "id": "c",
          "x": 2345,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e06:hangar",
          "edge": "e06",
          "target": "airlock",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e07:hangar",
          "edge": "e07",
          "target": "breach",
          "kind": "door",
          "x": 2770,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e10:hangar",
          "edge": "e10",
          "target": "dock",
          "kind": "door",
          "x": 1001,
          "y": 5,
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e12:hangar",
          "edge": "e12",
          "target": "boarding",
          "kind": "door",
          "x": 1516,
          "y": 5,
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e30:hangar",
          "edge": "e30",
          "target": "hold",
          "kind": "door",
          "x": 2031,
          "y": 5,
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "service-cargo:hangar",
          "edge": "service-cargo",
          "target": "workshop",
          "kind": "door",
          "x": 390,
          "y": 88,
          "repair": "repair-cargo",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.28,
        "pools": [
          {
            "x": 629,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 2088,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e06:hangar:return:-1",
          "portal": "e06:hangar",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e06:hangar:return:1",
          "portal": "e06:hangar",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e07:hangar:return:-1",
          "portal": "e07:hangar",
          "x": 2700,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e07:hangar:return:1",
          "portal": "e07:hangar",
          "x": 2828,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "service-cargo:hangar:return:-1",
          "portal": "service-cargo:hangar",
          "x": 320,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "service-cargo:hangar:return:1",
          "portal": "service-cargo:hangar",
          "x": 448,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "breach",
      "name": "Delilah breach",
      "zone": "marion",
      "style": "wreck",
      "mode": "profile",
      "width": 2240,
      "depth": 180,
      "deck": "C-02",
      "motif": "wreck",
      "description": "Crumpled plating in the background, torn cable in the foreground, vanishing line behind the fire screens.",
      "sourceStatus": "original-layout",
      "ambient": "amb_wreck",
      "props": [
        {
          "id": "breach:prop:0",
          "type": "debris",
          "x": 330,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "breach:prop:1",
          "type": "pipe",
          "x": 694,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "breach:prop:2",
          "type": "extinguisher",
          "x": 1030,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "breach:prop:3",
          "type": "barrel",
          "x": 1389,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "breach:prop:4",
          "type": "debris",
          "x": 1702,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "breach:prop:5",
          "type": "terminal",
          "x": 1915,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 2
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 538,
          "y": 88
        },
        {
          "id": "b",
          "x": 1232,
          "y": 88
        },
        {
          "id": "c",
          "x": 1837,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e07:breach",
          "edge": "e07",
          "target": "hangar",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.24,
        "pools": [
          {
            "x": 493,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1635,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e07:breach:return:-1",
          "portal": "e07:breach",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e07:breach:return:1",
          "portal": "e07:breach",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "workshop",
      "name": "Ship's workshop",
      "zone": "marion",
      "style": "industrial",
      "mode": "depth",
      "width": 1960,
      "depth": 180,
      "deck": "B-03",
      "motif": "tools",
      "description": "Workbench and tools grouped; consumables stored on trays rather than left in the middle of the doors.",
      "sourceStatus": "original-layout",
      "ambient": "amb_industrial",
      "props": [
        {
          "id": "workshop:prop:0",
          "type": "workbench",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "workshop:prop:1",
          "type": "serviceTrolley",
          "x": 1438,
          "y": 142,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "movable": "workshop-cart",
          "purpose": "Moving obstacle held in both hands; persistent position, no crush damage."
        },
        {
          "id": "workshop:prop:2",
          "type": "locker",
          "x": 902,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "workshop:prop:3",
          "type": "barrel",
          "x": 1215,
          "y": 160,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "workshop:prop:4",
          "type": "rack",
          "x": 1490,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "workshop:prop:5",
          "type": "terminal",
          "x": 1635,
          "y": 145,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "workshop:dressing:0",
          "type": "extinguisher",
          "x": 490,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "workshop:dressing:1",
          "type": "cable",
          "x": 780,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "workshop:dressing:2",
          "type": "pallet",
          "x": 1420,
          "y": 164,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "v03-workshop-0",
          "type": "cableSpool",
          "x": 1060,
          "y": 151,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Technical store reserved for human quarters."
        },
        {
          "id": "v03-workshop-1",
          "type": "sampleRack",
          "x": 1770,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Storage and checking of samples brought back to the workshop, away from the central traffic."
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 470,
          "y": 88
        },
        {
          "id": "b",
          "x": 1078,
          "y": 88
        },
        {
          "id": "c",
          "x": 1607,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e08:workshop",
          "edge": "e08",
          "target": "engineering",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "oth-annex-rec-1:a",
          "edge": "oth-annex-rec-1",
          "target": "rec",
          "x": 784,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "service-cargo:workshop",
          "edge": "service-cargo",
          "target": "hangar",
          "kind": "door",
          "x": 630,
          "y": 88,
          "repair": "repair-cargo",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.34,
        "pools": [
          {
            "x": 431,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1431,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e08:workshop:return:-1",
          "portal": "e08:workshop",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e08:workshop:return:1",
          "portal": "e08:workshop",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-rec-1:a:return:-1",
          "portal": "oth-annex-rec-1:a",
          "x": 714,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-rec-1:a:return:1",
          "portal": "oth-annex-rec-1:a",
          "x": 842,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "service-cargo:workshop:return:-1",
          "portal": "service-cargo:workshop",
          "x": 560,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "service-cargo:workshop:return:1",
          "portal": "service-cargo:workshop",
          "x": 688,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "medical",
      "name": "Infirmary",
      "zone": "marion",
      "style": "medical",
      "mode": "depth",
      "width": 2240,
      "depth": 180,
      "deck": "A-04",
      "motif": "medical",
      "description": "Medical unit powered by a visible local bus; beds and curtains create hiding places without blocking the aisle.",
      "sourceStatus": "original-layout",
      "ambient": "amb_medical",
      "props": [
        {
          "id": "medical:prop:0",
          "type": "medpod",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "medical:prop:1",
          "type": "bed",
          "x": 694,
          "y": 150,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "medical:prop:2",
          "type": "cabinet",
          "x": 1030,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "medical:prop:3",
          "type": "terminal",
          "x": 1389,
          "y": 160,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "medical:prop:4",
          "type": "bed",
          "x": 1702,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "medical:prop:5",
          "type": "chair",
          "x": 1915,
          "y": 145,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "medical:dressing:0",
          "type": "cable",
          "x": 420,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "medical:dressing:1",
          "type": "vent",
          "x": 870,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "medical:dressing:2",
          "type": "extinguisher",
          "x": 1510,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 538,
          "y": 88
        },
        {
          "id": "b",
          "x": 1232,
          "y": 88
        },
        {
          "id": "c",
          "x": 1837,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e04:medical",
          "edge": "e04",
          "target": "junction",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e31:medical",
          "edge": "e31",
          "target": "hold",
          "kind": "door",
          "x": 2150,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "service-medical:medical",
          "edge": "service-medical",
          "target": "rec",
          "kind": "door",
          "x": 1530,
          "y": 88,
          "repair": "repair-medical",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.66,
        "pools": [
          {
            "x": 493,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1635,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e04:medical:return:-1",
          "portal": "e04:medical",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e04:medical:return:1",
          "portal": "e04:medical",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e31:medical:return:-1",
          "portal": "e31:medical",
          "x": 2080,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e31:medical:return:1",
          "portal": "e31:medical",
          "x": 2208,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "service-medical:medical:return:-1",
          "portal": "service-medical:medical",
          "x": 1460,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "service-medical:medical:return:1",
          "portal": "service-medical:medical",
          "x": 1588,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "server",
      "name": "Computer core",
      "zone": "marion",
      "style": "server",
      "mode": "profile",
      "width": 1960,
      "depth": 180,
      "deck": "B-04",
      "motif": "core",
      "description": "Two-height racks and ceiling cables. The mechanical isolator stays separate from the compromised terminal.",
      "sourceStatus": "original-layout",
      "ambient": "amb_server",
      "props": [
        {
          "id": "server:prop:0",
          "type": "rack",
          "x": 330,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "server:prop:1",
          "type": "rack",
          "x": 608,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "server:prop:2",
          "type": "terminal",
          "x": 902,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "server:prop:3",
          "type": "pipe",
          "x": 1215,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "server:prop:4",
          "type": "rack",
          "x": 1490,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "server:prop:5",
          "type": "locker",
          "x": 1635,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "server:dressing:0",
          "type": "cable",
          "x": 430,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "server:dressing:1",
          "type": "vent",
          "x": 1370,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 470,
          "y": 88
        },
        {
          "id": "b",
          "x": 1078,
          "y": 88
        },
        {
          "id": "c",
          "x": 1607,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e09:server",
          "edge": "e09",
          "target": "engineering",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "oth-annex-maintenance-1:a",
          "edge": "oth-annex-maintenance-1",
          "target": "maintenance",
          "x": 784,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.3,
        "pools": [
          {
            "x": 431,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1431,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e09:server:return:-1",
          "portal": "e09:server",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e09:server:return:1",
          "portal": "e09:server",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-maintenance-1:a:return:-1",
          "portal": "oth-annex-maintenance-1:a",
          "x": 714,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-maintenance-1:a:return:1",
          "portal": "oth-annex-maintenance-1:a",
          "x": 842,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "dock",
      "name": "Narcissus docking",
      "zone": "marion",
      "style": "hangar",
      "mode": "depth",
      "width": 2100,
      "depth": 180,
      "deck": "C-03",
      "motif": "dock",
      "description": "Boarding gangway, docking arms and umbilical connection converge on a single shuttle.",
      "sourceStatus": "original-layout",
      "ambient": "amb_hangar",
      "props": [
        {
          "id": "dock:prop:0",
          "type": "console",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "dock:prop:1",
          "type": "pipe",
          "x": 651,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "dock:prop:2",
          "type": "crate",
          "x": 966,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "dock:prop:3",
          "type": "terminal",
          "x": 1302,
          "y": 160,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "dock:prop:4",
          "type": "barrel",
          "x": 1596,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "dock:prop:5",
          "type": "toolcart",
          "x": 1775,
          "y": 145,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "dock:dressing:0",
          "type": "cable",
          "x": 480,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "dock:dressing:1",
          "type": "strap",
          "x": 1180,
          "y": 164,
          "scale": 1,
          "solid": false,
          "variant": 1
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 504,
          "y": 88
        },
        {
          "id": "b",
          "x": 1155,
          "y": 88
        },
        {
          "id": "c",
          "x": 1722,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e10:dock",
          "edge": "e10",
          "target": "hangar",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e11:dock",
          "edge": "e11",
          "target": "narcissus",
          "kind": "door",
          "x": 2010,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.28,
        "pools": [
          {
            "x": 462,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1533,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e10:dock:return:-1",
          "portal": "e10:dock",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e10:dock:return:1",
          "portal": "e10:dock",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e11:dock:return:-1",
          "portal": "e11:dock",
          "x": 1940,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e11:dock:return:1",
          "portal": "e11:dock",
          "x": 2068,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "narcissus",
      "name": "Narcissus — cryostasis",
      "zone": "narcissus",
      "style": "medical",
      "mode": "profile",
      "width": 1600,
      "depth": 180,
      "deck": "N-01",
      "motif": "safe",
      "description": "Compact cockpit, cryostasis alcove and Jones's secure crate. No enemy enters this room.",
      "sourceStatus": "original-layout",
      "ambient": "amb_medical",
      "props": [
        {
          "id": "narcissus:prop:0",
          "type": "cryopod",
          "x": 330,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "narcissus:prop:1",
          "type": "catbox",
          "x": 496,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "narcissus:prop:2",
          "type": "console",
          "x": 736,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "narcissus:prop:3",
          "type": "locker",
          "x": 992,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "narcissus:prop:4",
          "type": "terminal",
          "x": 1216,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "narcissus:prop:5",
          "type": "cabinet",
          "x": 1275,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 1
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 384,
          "y": 88
        },
        {
          "id": "b",
          "x": 880,
          "y": 88
        },
        {
          "id": "c",
          "x": 1312,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e11:narcissus",
          "edge": "e11",
          "target": "dock",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.66,
        "pools": [
          {
            "x": 352,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1168,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e11:narcissus:return:-1",
          "portal": "e11:narcissus",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e11:narcissus:return:1",
          "portal": "e11:narcissus",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "samson",
      "name": "Samson — hold",
      "zone": "samson",
      "style": "hangar",
      "mode": "depth",
      "width": 2140,
      "depth": 180,
      "deck": "S-01",
      "motif": "shuttle",
      "description": "Ramp on the left, fuel pallet and floor fastenings; cockpit linked by a real back door.",
      "sourceStatus": "original-layout",
      "ambient": "amb_hangar",
      "props": [
        {
          "id": "samson:prop:0",
          "type": "crate",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "samson:prop:1",
          "type": "pallet",
          "x": 663,
          "y": 150,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "samson:prop:2",
          "type": "barrel",
          "x": 984,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "samson:prop:3",
          "type": "strap",
          "x": 1327,
          "y": 150,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "samson:prop:4",
          "type": "crate",
          "x": 1626,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "samson:prop:5",
          "type": "terminal",
          "x": 1815,
          "y": 145,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "samson:dressing:0",
          "type": "strap",
          "x": 580,
          "y": 166,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "samson:dressing:1",
          "type": "cable",
          "x": 1450,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 514,
          "y": 88
        },
        {
          "id": "b",
          "x": 1177,
          "y": 88
        },
        {
          "id": "c",
          "x": 1755,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e13:samson",
          "edge": "e13",
          "target": "cockpit",
          "kind": "door",
          "x": 2050,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "v10-arm-samson:samson",
          "edge": "v10-arm-samson",
          "target": "docking_arm",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.28,
        "pools": [
          {
            "x": 471,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1562,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e13:samson:return:-1",
          "portal": "e13:samson",
          "x": 1980,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e13:samson:return:1",
          "portal": "e13:samson",
          "x": 2108,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v10-arm-samson:samson:return:-1",
          "portal": "v10-arm-samson:samson",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v10-arm-samson:samson:return:1",
          "portal": "v10-arm-samson:samson",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function/place attested in an excerpt",
        "layout": "original plan, not dimensioned",
        "source": "F02"
      }
    },
    {
      "id": "cockpit",
      "name": "Samson — cockpit",
      "zone": "samson",
      "style": "ship",
      "mode": "profile",
      "width": 1560,
      "depth": 180,
      "deck": "S-02",
      "motif": "flight",
      "description": "Two seats and flight panel; the view changes only when the transfer between orbit and ground is allowed.",
      "sourceStatus": "original-layout",
      "ambient": "amb_ship",
      "props": [
        {
          "id": "cockpit:prop:0",
          "type": "chair",
          "x": 330,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "cockpit:prop:1",
          "type": "console",
          "x": 484,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "cockpit:prop:2",
          "type": "chair",
          "x": 718,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "cockpit:prop:3",
          "type": "terminal",
          "x": 967,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "cockpit:prop:4",
          "type": "locker",
          "x": 1186,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "cockpit:prop:5",
          "type": "console",
          "x": 1235,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 0
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 374,
          "y": 88
        },
        {
          "id": "b",
          "x": 858,
          "y": 88
        },
        {
          "id": "c",
          "x": 1279,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e13:cockpit",
          "edge": "e13",
          "target": "samson",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e14:cockpit",
          "edge": "e14",
          "target": "landing",
          "kind": "shuttle",
          "x": 1470,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.42,
        "pools": [
          {
            "x": 343,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1139,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e13:cockpit:return:-1",
          "portal": "e13:cockpit",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e13:cockpit:return:1",
          "portal": "e13:cockpit",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e14:cockpit:return:-1",
          "portal": "e14:cockpit",
          "x": 1400,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e14:cockpit:return:1",
          "portal": "e14:cockpit",
          "x": 1528,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function/place attested in an excerpt",
        "layout": "original plan, not dimensioned",
        "source": "F02"
      }
    },
    {
      "id": "landing",
      "name": "LV-178 — landing pad",
      "zone": "surface",
      "style": "surface",
      "mode": "depth",
      "width": 2800,
      "depth": 180,
      "deck": "L-01",
      "motif": "landing",
      "description": "Platform anchored in the sand, beacons lined along the edges, layered rock beyond the perimeter.",
      "sourceStatus": "original-layout",
      "ambient": "amb_surface",
      "props": [
        {
          "id": "landing:prop:0",
          "type": "beacon",
          "x": 330,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "landing:prop:1",
          "type": "barrel",
          "x": 868,
          "y": 150,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "landing:prop:2",
          "type": "pallet",
          "x": 1288,
          "y": 150,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "landing:prop:3",
          "type": "crate",
          "x": 1736,
          "y": 160,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "landing:prop:4",
          "type": "beacon",
          "x": 2128,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "landing:prop:5",
          "type": "pipe",
          "x": 2475,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "landing:dressing:0",
          "type": "cable",
          "x": 1190,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "landing:dressing:1",
          "type": "strap",
          "x": 1840,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 1
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 672,
          "y": 88
        },
        {
          "id": "b",
          "x": 1540,
          "y": 88
        },
        {
          "id": "c",
          "x": 2296,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e14:landing",
          "edge": "e14",
          "target": "cockpit",
          "kind": "shuttle",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e15:landing",
          "edge": "e15",
          "target": "control",
          "kind": "door",
          "x": 2710,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.66,
        "pools": [
          {
            "x": 616,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 2044,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e14:landing:return:-1",
          "portal": "e14:landing",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e14:landing:return:1",
          "portal": "e14:landing",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e15:landing:return:-1",
          "portal": "e15:landing",
          "x": 2640,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e15:landing:return:1",
          "portal": "e15:landing",
          "x": 2768,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "control",
      "name": "Concession post",
      "zone": "surface",
      "style": "industrial",
      "mode": "depth",
      "width": 2100,
      "depth": 180,
      "deck": "L-02",
      "motif": "control",
      "description": "Double-walled prefab room, shaft map and locker room near the airlock; power reserve under cover.",
      "sourceStatus": "original-layout",
      "ambient": "amb_industrial",
      "props": [
        {
          "id": "control:prop:0",
          "type": "terminal",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "control:prop:1",
          "type": "locker",
          "x": 651,
          "y": 150,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "control:prop:2",
          "type": "workbench",
          "x": 966,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "control:prop:3",
          "type": "chair",
          "x": 1302,
          "y": 160,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "control:prop:4",
          "type": "generator",
          "x": 1596,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "control:prop:5",
          "type": "rack",
          "x": 1775,
          "y": 145,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "control:dressing:0",
          "type": "cable",
          "x": 520,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "control:dressing:1",
          "type": "vent",
          "x": 1190,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "v03-control-0",
          "type": "serviceHatch",
          "x": 1460,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 0,
          "purpose": "Wall dressing; not presented as a usable passage."
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 504,
          "y": 88
        },
        {
          "id": "b",
          "x": 1155,
          "y": 88
        },
        {
          "id": "c",
          "x": 1722,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e15:control",
          "edge": "e15",
          "target": "landing",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e16:control",
          "edge": "e16",
          "target": "stores",
          "kind": "door",
          "x": 2010,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e17:control",
          "edge": "e17",
          "target": "lift_top",
          "kind": "door",
          "x": 735,
          "y": 5,
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.34,
        "pools": [
          {
            "x": 462,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1533,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e15:control:return:-1",
          "portal": "e15:control",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e15:control:return:1",
          "portal": "e15:control",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e16:control:return:-1",
          "portal": "e16:control",
          "x": 1940,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e16:control:return:1",
          "portal": "e16:control",
          "x": 2068,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "stores",
      "name": "Cell store",
      "zone": "surface",
      "style": "industrial",
      "mode": "depth",
      "width": 2360,
      "depth": 180,
      "deck": "L-03",
      "motif": "cells",
      "description": "Cells on insulated cradles, control table at the back; no fuel in the lift passage.",
      "sourceStatus": "original-layout",
      "ambient": "amb_industrial",
      "props": [
        {
          "id": "stores:prop:0",
          "type": "cell",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "stores:prop:1",
          "type": "cell",
          "x": 732,
          "y": 150,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "stores:prop:2",
          "type": "terminal",
          "x": 1086,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "stores:prop:3",
          "type": "pallet",
          "x": 1463,
          "y": 150,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "stores:prop:4",
          "type": "cabinet",
          "x": 1794,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "stores:prop:5",
          "type": "serviceTrolley",
          "x": 2080,
          "y": 143,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "movable": "stores-cart",
          "purpose": "Moving obstacle held in both hands; persistent position, no crush damage."
        },
        {
          "id": "v03-stores-0",
          "type": "sampleRack",
          "x": 740,
          "y": 151,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Sampling at the working face."
        },
        {
          "id": "v03-stores-1",
          "type": "cableSpool",
          "x": 1300,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Technical store reserved for human quarters."
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 566,
          "y": 88
        },
        {
          "id": "b",
          "x": 1298,
          "y": 88
        },
        {
          "id": "c",
          "x": 1935,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e16:stores",
          "edge": "e16",
          "target": "control",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e29:stores",
          "edge": "e29",
          "target": "lift_east",
          "kind": "lift",
          "x": 2270,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.34,
        "pools": [
          {
            "x": 519,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1723,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e16:stores:return:-1",
          "portal": "e16:stores",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e16:stores:return:1",
          "portal": "e16:stores",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e29:stores:return:-1",
          "portal": "e29:stores",
          "x": 2200,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e29:stores:return:1",
          "portal": "e29:stores",
          "x": 2328,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "lift_top",
      "name": "Main shaft — head",
      "zone": "surface",
      "style": "industrial",
      "mode": "profile",
      "width": 1700,
      "depth": 180,
      "deck": "L-04",
      "motif": "lift",
      "description": "Vertical cage and cable guides. The descent really changes room and level on the map.",
      "sourceStatus": "original-layout",
      "ambient": "amb_industrial",
      "props": [
        {
          "id": "lift_top:prop:0",
          "type": "winch",
          "x": 330,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "lift_top:prop:1",
          "type": "terminal",
          "x": 527,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "lift_top:prop:2",
          "type": "pipe",
          "x": 782,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "lift_top:prop:3",
          "type": "locker",
          "x": 1054,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "lift_top:prop:4",
          "type": "beam",
          "x": 1292,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "lift_top:prop:5",
          "type": "cable",
          "x": 1375,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 408,
          "y": 88
        },
        {
          "id": "b",
          "x": 935,
          "y": 88
        },
        {
          "id": "c",
          "x": 1394,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e17:lift_top",
          "edge": "e17",
          "target": "control",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e18:lift_top",
          "edge": "e18",
          "target": "lift_bottom",
          "kind": "lift",
          "x": 1610,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.34,
        "pools": [
          {
            "x": 374,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1241,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e17:lift_top:return:-1",
          "portal": "e17:lift_top",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e17:lift_top:return:1",
          "portal": "e17:lift_top",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e18:lift_top:return:-1",
          "portal": "e18:lift_top",
          "x": 1540,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e18:lift_top:return:1",
          "portal": "e18:lift_top",
          "x": 1668,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "lift_bottom",
      "name": "Main shaft — bottom",
      "zone": "mine",
      "style": "mine",
      "mode": "profile",
      "width": 2020,
      "depth": 180,
      "deck": "M-01",
      "motif": "fall",
      "description": "Wrecked cage at the bottom, clearance gallery in front; dust and beams reveal a non-playable depth.",
      "sourceStatus": "original-layout",
      "ambient": "amb_mine",
      "props": [
        {
          "id": "lift_bottom:prop:0",
          "type": "debris",
          "x": 330,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "lift_bottom:prop:1",
          "type": "winch",
          "x": 626,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "lift_bottom:prop:2",
          "type": "rail",
          "x": 929,
          "y": 150,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "lift_bottom:prop:3",
          "type": "beam",
          "x": 1252,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "lift_bottom:prop:4",
          "type": "pipe",
          "x": 1535,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "lift_bottom:prop:5",
          "type": "toolcart",
          "x": 1695,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 2
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 485,
          "y": 88
        },
        {
          "id": "b",
          "x": 1111,
          "y": 88
        },
        {
          "id": "c",
          "x": 1656,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e18:lift_bottom",
          "edge": "e18",
          "target": "lift_top",
          "kind": "lift",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e19:lift_bottom",
          "edge": "e19",
          "target": "haul",
          "kind": "door",
          "x": 1930,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.2,
        "pools": [
          {
            "x": 444,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1475,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e18:lift_bottom:return:-1",
          "portal": "e18:lift_bottom",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e18:lift_bottom:return:1",
          "portal": "e18:lift_bottom",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e19:lift_bottom:return:-1",
          "portal": "e19:lift_bottom",
          "x": 1860,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e19:lift_bottom:return:1",
          "portal": "e19:lift_bottom",
          "x": 1988,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "haul",
      "name": "Haulage gallery",
      "zone": "mine",
      "style": "mine",
      "mode": "depth",
      "width": 2840,
      "depth": 180,
      "deck": "M-02",
      "motif": "haul",
      "description": "Continuous rails in the same strip, conveyor at the back, refuges in marked niches.",
      "sourceStatus": "original-layout",
      "ambient": "amb_mine",
      "props": [
        {
          "id": "haul:prop:0",
          "type": "oreTrolley",
          "x": 790,
          "y": 143,
          "scale": 1,
          "solid": true,
          "variant": 1,
          "movable": "haul-cart",
          "purpose": "Moving obstacle held in both hands; persistent position, no crush damage."
        },
        {
          "id": "haul:prop:1",
          "type": "beam",
          "x": 880,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "haul:prop:2",
          "type": "rail",
          "x": 1306,
          "y": 150,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "haul:prop:3",
          "type": "ore",
          "x": 1761,
          "y": 160,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "haul:prop:4",
          "type": "pipe",
          "x": 2158,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "haul:prop:5",
          "type": "crate",
          "x": 2515,
          "y": 145,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "haul:dressing:0",
          "type": "beam",
          "x": 470,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "haul:dressing:1",
          "type": "cable",
          "x": 1060,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "haul:dressing:2",
          "type": "rail",
          "x": 1860,
          "y": 164,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "v03-haul-0",
          "type": "cableSpool",
          "x": 1040,
          "y": 153,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Technical store reserved for human quarters."
        },
        {
          "id": "v03-haul-1",
          "type": "sampleRack",
          "x": 2220,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Sampling at the working face."
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 682,
          "y": 88
        },
        {
          "id": "b",
          "x": 1562,
          "y": 88
        },
        {
          "id": "c",
          "x": 2329,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e19:haul",
          "edge": "e19",
          "target": "lift_bottom",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e20:haul",
          "edge": "e20",
          "target": "pump",
          "kind": "door",
          "x": 2750,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e21:haul",
          "edge": "e21",
          "target": "refuge",
          "kind": "door",
          "x": 994,
          "y": 5,
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e22:haul",
          "edge": "e22",
          "target": "vein",
          "kind": "door",
          "x": 1505,
          "y": 5,
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "oth-annex-drain-0:a",
          "edge": "oth-annex-drain-0",
          "target": "drain",
          "x": 1136,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "v07-haul-return:haul",
          "edge": "v07-haul-return",
          "target": "return_gallery",
          "x": 1310,
          "y": 5,
          "kind": "door",
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.2,
        "pools": [
          {
            "x": 625,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 2073,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e19:haul:return:-1",
          "portal": "e19:haul",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e19:haul:return:1",
          "portal": "e19:haul",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e20:haul:return:-1",
          "portal": "e20:haul",
          "x": 2680,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e20:haul:return:1",
          "portal": "e20:haul",
          "x": 2808,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-drain-0:a:return:-1",
          "portal": "oth-annex-drain-0:a",
          "x": 1066,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-drain-0:a:return:1",
          "portal": "oth-annex-drain-0:a",
          "x": 1194,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "pump",
      "name": "Pumping station",
      "zone": "mine",
      "style": "industrial",
      "mode": "depth",
      "width": 2420,
      "depth": 180,
      "deck": "M-03",
      "motif": "pump",
      "description": "Pumps on plinths, gutters and maintenance walkways; the purge closes an identified pipe.",
      "sourceStatus": "original-layout",
      "ambient": "amb_industrial",
      "props": [
        {
          "id": "pump:prop:0",
          "type": "pump",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "pump:prop:1",
          "type": "valve",
          "x": 750,
          "y": 150,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "pump:prop:2",
          "type": "pipe",
          "x": 1113,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "pump:prop:3",
          "type": "barrel",
          "x": 1500,
          "y": 160,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "pump:prop:4",
          "type": "generator",
          "x": 1839,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "pump:prop:5",
          "type": "terminal",
          "x": 2095,
          "y": 145,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "pump:dressing:0",
          "type": "pipe",
          "x": 920,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "pump:dressing:1",
          "type": "cable",
          "x": 1720,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "v03-pump-0",
          "type": "cableSpool",
          "x": 2130,
          "y": 154,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Technical store reserved for human quarters."
        },
        {
          "id": "v09-pump-cart",
          "type": "serviceTrolley",
          "x": 785,
          "y": 75,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "movable": "pump-cart",
          "purpose": "Moving obstacle held in both hands; persistent position, no crush damage."
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 581,
          "y": 88
        },
        {
          "id": "b",
          "x": 1331,
          "y": 88
        },
        {
          "id": "c",
          "x": 1984,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e20:pump",
          "edge": "e20",
          "target": "haul",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e32:pump",
          "edge": "e32",
          "target": "vein",
          "kind": "door",
          "x": 2330,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "oth-annex-drain-1:a",
          "edge": "oth-annex-drain-1",
          "target": "drain",
          "x": 968,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.34,
        "pools": [
          {
            "x": 532,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1767,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e20:pump:return:-1",
          "portal": "e20:pump",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e20:pump:return:1",
          "portal": "e20:pump",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e32:pump:return:-1",
          "portal": "e32:pump",
          "x": 2260,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e32:pump:return:1",
          "portal": "e32:pump",
          "x": 2388,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-drain-1:a:return:-1",
          "portal": "oth-annex-drain-1:a",
          "x": 898,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-drain-1:a:return:1",
          "portal": "oth-annex-drain-1:a",
          "x": 1026,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "refuge",
      "name": "Miners' shelter",
      "zone": "mine",
      "style": "mine",
      "mode": "depth",
      "width": 1800,
      "depth": 180,
      "deck": "M-04",
      "motif": "refuge",
      "description": "Benches, lockers and emergency bottles. Optional quiet alcove, distinct from a mission exit.",
      "sourceStatus": "original-layout",
      "ambient": "amb_mine",
      "props": [
        {
          "id": "refuge:prop:0",
          "type": "bench",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "refuge:prop:1",
          "type": "locker",
          "x": 558,
          "y": 150,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "refuge:prop:2",
          "type": "cabinet",
          "x": 828,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "refuge:prop:3",
          "type": "barrel",
          "x": 1116,
          "y": 160,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "refuge:prop:4",
          "type": "terminal",
          "x": 1368,
          "y": 18,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "refuge:prop:5",
          "type": "extinguisher",
          "x": 1475,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 432,
          "y": 88
        },
        {
          "id": "b",
          "x": 990,
          "y": 88
        },
        {
          "id": "c",
          "x": 1476,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e21:refuge",
          "edge": "e21",
          "target": "haul",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.2,
        "pools": [
          {
            "x": 396,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1314,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e21:refuge:return:-1",
          "portal": "e21:refuge",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e21:refuge:return:1",
          "portal": "e21:refuge",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "vein",
      "name": "Trimonite face",
      "zone": "mine",
      "style": "mine",
      "mode": "depth",
      "width": 2660,
      "depth": 180,
      "deck": "M-05",
      "motif": "ore",
      "description": "Drill stopped at the working face; ore only in the rock or the skips, not as floating loot.",
      "sourceStatus": "original-layout",
      "ambient": "amb_mine",
      "props": [
        {
          "id": "vein:prop:0",
          "type": "drill",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "vein:prop:1",
          "type": "ore",
          "x": 825,
          "y": 150,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "vein:prop:2",
          "type": "minecart",
          "x": 1224,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "vein:prop:3",
          "type": "beam",
          "x": 1649,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "vein:prop:4",
          "type": "rail",
          "x": 2022,
          "y": 150,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "vein:prop:5",
          "type": "terminal",
          "x": 2335,
          "y": 145,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "vein:dressing:0",
          "type": "beam",
          "x": 650,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "vein:dressing:1",
          "type": "rail",
          "x": 1450,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "v03-vein-0",
          "type": "sampleRack",
          "x": 2040,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Sampling at the working face."
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 638,
          "y": 88
        },
        {
          "id": "b",
          "x": 1463,
          "y": 88
        },
        {
          "id": "c",
          "x": 2181,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e22:vein",
          "edge": "e22",
          "target": "haul",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e23:vein",
          "edge": "e23",
          "target": "fissure",
          "kind": "door",
          "x": 2570,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e32:vein",
          "edge": "e32",
          "target": "pump",
          "kind": "door",
          "x": 931,
          "y": 5,
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "service-mine:vein",
          "edge": "service-mine",
          "target": "drain",
          "kind": "door",
          "x": 370,
          "y": 88,
          "repair": "repair-mine",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "v07-exchange-vein:vein",
          "edge": "v07-exchange-vein",
          "target": "exchanger",
          "x": 2370,
          "y": 5,
          "kind": "door",
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.2,
        "pools": [
          {
            "x": 585,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1942,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e22:vein:return:-1",
          "portal": "e22:vein",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e22:vein:return:1",
          "portal": "e22:vein",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e23:vein:return:-1",
          "portal": "e23:vein",
          "x": 2500,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e23:vein:return:1",
          "portal": "e23:vein",
          "x": 2628,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "service-mine:vein:return:-1",
          "portal": "service-mine:vein",
          "x": 300,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "service-mine:vein:return:1",
          "portal": "service-mine:vein",
          "x": 428,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "fissure",
      "name": "Access fault",
      "zone": "mine",
      "style": "cavern",
      "mode": "profile",
      "width": 2120,
      "depth": 180,
      "deck": "M-06",
      "motif": "threshold",
      "description": "The human props stop before an alien hull. Low passage that forces you to cut the noise.",
      "sourceStatus": "original-layout",
      "ambient": "amb_cavern",
      "props": [
        {
          "id": "fissure:prop:0",
          "type": "beam",
          "x": 330,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "fissure:prop:1",
          "type": "ore",
          "x": 657,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "fissure:prop:2",
          "type": "rock",
          "x": 975,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "fissure:prop:3",
          "type": "debris",
          "x": 1314,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "fissure:prop:4",
          "type": "rock",
          "x": 1611,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "fissure:prop:5",
          "type": "beacon",
          "x": 1795,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 509,
          "y": 88
        },
        {
          "id": "b",
          "x": 1166,
          "y": 88
        },
        {
          "id": "c",
          "x": 1738,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e23:fissure",
          "edge": "e23",
          "target": "vein",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e24:fissure",
          "edge": "e24",
          "target": "vestibule",
          "kind": "door",
          "x": 2030,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.16,
        "pools": [
          {
            "x": 1018,
            "y": 60,
            "radius": 280,
            "strength": 0.25
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e23:fissure:return:-1",
          "portal": "e23:fissure",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e23:fissure:return:1",
          "portal": "e23:fissure",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e24:fissure:return:-1",
          "portal": "e24:fissure",
          "x": 1960,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e24:fissure:return:1",
          "portal": "e24:fissure",
          "x": 2088,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "vestibule",
      "name": "Buried wreck — threshold",
      "zone": "derelict",
      "style": "derelict",
      "mode": "depth",
      "width": 2580,
      "depth": 180,
      "deck": "D-01",
      "motif": "alien",
      "description": "Alien architecture with asymmetric ribs; no human console grows out of the hull.",
      "sourceStatus": "original-layout",
      "ambient": "amb_derelict",
      "props": [
        {
          "id": "vestibule:prop:0",
          "type": "rib",
          "x": 330,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "vestibule:prop:1",
          "type": "resin",
          "x": 800,
          "y": 150,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "vestibule:prop:2",
          "type": "rock",
          "x": 1187,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "vestibule:prop:3",
          "type": "rib",
          "x": 1600,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "vestibule:prop:4",
          "type": "fossil",
          "x": 1961,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "vestibule:prop:5",
          "type": "resin",
          "x": 2255,
          "y": 145,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "v03-vestibule-0",
          "type": "bioTendrils",
          "x": 630,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Organic mass against the back; no industrial pipe."
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 619,
          "y": 88
        },
        {
          "id": "b",
          "x": 1419,
          "y": 88
        },
        {
          "id": "c",
          "x": 2116,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e24:vestibule",
          "edge": "e24",
          "target": "fissure",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e25:vestibule",
          "edge": "e25",
          "target": "fossils",
          "kind": "door",
          "x": 2490,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.14,
        "pools": [
          {
            "x": 1238,
            "y": 60,
            "radius": 280,
            "strength": 0.25
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e24:vestibule:return:-1",
          "portal": "e24:vestibule",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e24:vestibule:return:1",
          "portal": "e24:vestibule",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e25:vestibule:return:-1",
          "portal": "e25:vestibule",
          "x": 2420,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e25:vestibule:return:1",
          "portal": "e25:vestibule",
          "x": 2548,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "fossils",
      "name": "Remains chamber",
      "zone": "derelict",
      "style": "derelict",
      "mode": "depth",
      "width": 2400,
      "depth": 180,
      "deck": "D-02",
      "motif": "fossils",
      "description": "Fossilised remains of unknown builders. The shape is an interpretation, not an official model.",
      "sourceStatus": "original-layout",
      "ambient": "amb_derelict",
      "props": [
        {
          "id": "fossils:prop:0",
          "type": "fossil",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "fossils:prop:1",
          "type": "rib",
          "x": 744,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "fossils:prop:2",
          "type": "resin",
          "x": 1104,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "fossils:prop:3",
          "type": "rock",
          "x": 1488,
          "y": 160,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "fossils:prop:4",
          "type": "fossil",
          "x": 1824,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "fossils:prop:5",
          "type": "rib",
          "x": 2075,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "fossils:dressing:0",
          "type": "rib",
          "x": 520,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "fossils:dressing:1",
          "type": "resin",
          "x": 970,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "v03-fossils-0",
          "type": "bioTendrils",
          "x": 840,
          "y": 156,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Organic mass against the back; no industrial pipe."
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 576,
          "y": 88
        },
        {
          "id": "b",
          "x": 1320,
          "y": 88
        },
        {
          "id": "c",
          "x": 1968,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e25:fossils",
          "edge": "e25",
          "target": "vestibule",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e26:fossils",
          "edge": "e26",
          "target": "eggs",
          "kind": "door",
          "x": 2310,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "oth-annex-alcove-0:a",
          "edge": "oth-annex-alcove-0",
          "target": "alcove",
          "x": 960,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "service-vestibule",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.14,
        "pools": [
          {
            "x": 1152,
            "y": 60,
            "radius": 280,
            "strength": 0.25
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e25:fossils:return:-1",
          "portal": "e25:fossils",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e25:fossils:return:1",
          "portal": "e25:fossils",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e26:fossils:return:-1",
          "portal": "e26:fossils",
          "x": 2240,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e26:fossils:return:1",
          "portal": "e26:fossils",
          "x": 2368,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-alcove-0:a:return:-1",
          "portal": "oth-annex-alcove-0:a",
          "x": 890,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-alcove-0:a:return:1",
          "portal": "oth-annex-alcove-0:a",
          "x": 1018,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "eggs",
      "name": "Incubation chamber",
      "zone": "derelict",
      "style": "hive",
      "mode": "depth",
      "width": 2860,
      "depth": 180,
      "deck": "D-03",
      "motif": "eggs",
      "description": "Eggs placed in niches, resin on supports; a readable path goes round them without forcing an extermination.",
      "sourceStatus": "original-layout",
      "ambient": "amb_hive",
      "props": [
        {
          "id": "eggs:prop:0",
          "type": "egg",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "eggs:prop:1",
          "type": "resin",
          "x": 887,
          "y": 150,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "eggs:prop:2",
          "type": "egg",
          "x": 1316,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "eggs:prop:3",
          "type": "rib",
          "x": 1773,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "eggs:prop:4",
          "type": "egg",
          "x": 2174,
          "y": 18,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "eggs:prop:5",
          "type": "resin",
          "x": 2535,
          "y": 145,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "eggs:dressing:0",
          "type": "rib",
          "x": 590,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "eggs:dressing:1",
          "type": "rib",
          "x": 2000,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "v03-eggs-0",
          "type": "bioTendrils",
          "x": 1990,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Organic mass against the back; no industrial pipe."
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 686,
          "y": 88
        },
        {
          "id": "b",
          "x": 1573,
          "y": 88
        },
        {
          "id": "c",
          "x": 2345,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e26:eggs",
          "edge": "e26",
          "target": "fossils",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e27:eggs",
          "edge": "e27",
          "target": "bypass",
          "kind": "door",
          "x": 2770,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.12,
        "pools": [
          {
            "x": 1373,
            "y": 60,
            "radius": 280,
            "strength": 0.25
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e26:eggs:return:-1",
          "portal": "e26:eggs",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e26:eggs:return:1",
          "portal": "e26:eggs",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e27:eggs:return:-1",
          "portal": "e27:eggs",
          "x": 2700,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e27:eggs:return:1",
          "portal": "e27:eggs",
          "x": 2828,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "bypass",
      "name": "Hull seam",
      "zone": "derelict",
      "style": "hive",
      "mode": "profile",
      "width": 2200,
      "depth": 180,
      "deck": "D-04",
      "motif": "escape",
      "description": "Narrow side path between two ribs, deep plane kept for silhouettes, no touchable enemies off-plane.",
      "sourceStatus": "original-layout",
      "ambient": "amb_hive",
      "props": [
        {
          "id": "bypass:prop:0",
          "type": "rib",
          "x": 330,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "bypass:prop:1",
          "type": "resin",
          "x": 682,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "bypass:prop:2",
          "type": "rock",
          "x": 1012,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "bypass:prop:3",
          "type": "egg",
          "x": 1364,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "bypass:prop:4",
          "type": "rib",
          "x": 1672,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "bypass:prop:5",
          "type": "resin",
          "x": 1875,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "bypass:dressing:0",
          "type": "rib",
          "x": 890,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "bypass:dressing:1",
          "type": "rib",
          "x": 1510,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 528,
          "y": 88
        },
        {
          "id": "b",
          "x": 1210,
          "y": 88
        },
        {
          "id": "c",
          "x": 1804,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e27:bypass",
          "edge": "e27",
          "target": "eggs",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e28:bypass",
          "edge": "e28",
          "target": "lift_east",
          "kind": "door",
          "x": 2110,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "oth-annex-alcove-1:a",
          "edge": "oth-annex-alcove-1",
          "target": "alcove",
          "x": 880,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "service-vestibule",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.12,
        "pools": [
          {
            "x": 1056,
            "y": 60,
            "radius": 280,
            "strength": 0.25
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e27:bypass:return:-1",
          "portal": "e27:bypass",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e27:bypass:return:1",
          "portal": "e27:bypass",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e28:bypass:return:-1",
          "portal": "e28:bypass",
          "x": 2040,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e28:bypass:return:1",
          "portal": "e28:bypass",
          "x": 2168,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-alcove-1:a:return:-1",
          "portal": "oth-annex-alcove-1:a",
          "x": 810,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-alcove-1:a:return:1",
          "portal": "oth-annex-alcove-1:a",
          "x": 938,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "lift_east",
      "name": "Secondary shaft — cage",
      "zone": "mine",
      "style": "mine",
      "mode": "profile",
      "width": 1960,
      "depth": 180,
      "deck": "M-07",
      "motif": "ascent",
      "description": "Exit through a cage separate from the sabotaged shaft; rails, winch and cables are connected to the ceiling.",
      "sourceStatus": "original-layout",
      "ambient": "amb_mine",
      "props": [
        {
          "id": "lift_east:prop:0",
          "type": "winch",
          "x": 330,
          "y": 16,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "lift_east:prop:1",
          "type": "beam",
          "x": 608,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "lift_east:prop:2",
          "type": "rail",
          "x": 902,
          "y": 150,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "lift_east:prop:3",
          "type": "terminal",
          "x": 1215,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "lift_east:prop:4",
          "type": "pipe",
          "x": 1490,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "lift_east:prop:5",
          "type": "crate",
          "x": 1635,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 0
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 470,
          "y": 88
        },
        {
          "id": "b",
          "x": 1078,
          "y": 88
        },
        {
          "id": "c",
          "x": 1607,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e28:lift_east",
          "edge": "e28",
          "target": "bypass",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e29:lift_east",
          "edge": "e29",
          "target": "stores",
          "kind": "lift",
          "x": 1870,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.2,
        "pools": [
          {
            "x": 431,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1431,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e28:lift_east:return:-1",
          "portal": "e28:lift_east",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e28:lift_east:return:1",
          "portal": "e28:lift_east",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e29:lift_east:return:-1",
          "portal": "e29:lift_east",
          "x": 1800,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e29:lift_east:return:1",
          "portal": "e29:lift_east",
          "x": 1928,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "hold",
      "name": "Quarantine hold",
      "zone": "marion",
      "style": "wreck",
      "mode": "depth",
      "width": 2600,
      "depth": 180,
      "deck": "C-04",
      "motif": "quarantine",
      "description": "Firewalls and cargo compartment. The last danger doesn't reappear after it's contained.",
      "sourceStatus": "original-layout",
      "ambient": "amb_wreck",
      "props": [
        {
          "id": "hold:prop:0",
          "type": "crate",
          "x": 330,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "hold:prop:1",
          "type": "barrel",
          "x": 806,
          "y": 150,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "hold:prop:2",
          "type": "oreTrolley",
          "x": 1080,
          "y": 143,
          "scale": 1,
          "solid": true,
          "variant": 1,
          "movable": "hold-cart",
          "purpose": "Moving obstacle held in both hands; persistent position, no crush damage."
        },
        {
          "id": "hold:prop:3",
          "type": "pipe",
          "x": 1612,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "hold:prop:4",
          "type": "debris",
          "x": 1976,
          "y": 18,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "hold:prop:5",
          "type": "terminal",
          "x": 2275,
          "y": 145,
          "scale": 1,
          "solid": false,
          "variant": 1
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 624,
          "y": 88
        },
        {
          "id": "b",
          "x": 1430,
          "y": 88
        },
        {
          "id": "c",
          "x": 2132,
          "y": 88
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "e30:hold",
          "edge": "e30",
          "target": "hangar",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "e31:hold",
          "edge": "e31",
          "target": "medical",
          "kind": "door",
          "x": 2510,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.24,
        "pools": [
          {
            "x": 572,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1898,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "e30:hold:return:-1",
          "portal": "e30:hold",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e30:hold:return:1",
          "portal": "e30:hold",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e31:hold:return:-1",
          "portal": "e31:hold",
          "x": 2440,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e31:hold:return:1",
          "portal": "e31:hold",
          "x": 2568,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "rec",
      "name": "BeeBee’s — rest mess",
      "zone": "marion",
      "style": "industrial",
      "mode": "depth",
      "width": 1780,
      "depth": 180,
      "deck": "B-03",
      "motif": "recreation",
      "description": "The counter, the tables and the serving hatch leave a central aisle. Two accesses join the walkway and the workshop.",
      "sourceStatus": "original-layout",
      "ambient": "amb_ship",
      "props": [
        {
          "id": "rec:prop:0",
          "type": "bench",
          "x": 430,
          "y": 145,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "rec:prop:1",
          "type": "console",
          "x": 720,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "rec:prop:2",
          "type": "cabinet",
          "x": 1050,
          "y": 155,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "rec:prop:3",
          "type": "terminal",
          "x": 1390,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 3
        },
        {
          "id": "rec:dressing:0",
          "type": "cable",
          "x": 950,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "rec:dressing:1",
          "type": "vent",
          "x": 1250,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        }
      ],
      "nodes": [],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "oth-annex-rec-0:b",
          "edge": "oth-annex-rec-0",
          "target": "junction",
          "x": 110,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "oth-annex-rec-1:b",
          "edge": "oth-annex-rec-1",
          "target": "workshop",
          "x": 1670,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "service-medical:rec",
          "edge": "service-medical",
          "target": "medical",
          "kind": "door",
          "x": 925,
          "y": 88,
          "repair": "repair-medical",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.34,
        "pools": [
          {
            "x": 392,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1299,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "oth-annex-rec-0:b:return:-1",
          "portal": "oth-annex-rec-0:b",
          "x": 40,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-rec-0:b:return:1",
          "portal": "oth-annex-rec-0:b",
          "x": 168,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-rec-1:b:return:-1",
          "portal": "oth-annex-rec-1:b",
          "x": 1600,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-rec-1:b:return:1",
          "portal": "oth-annex-rec-1:b",
          "x": 1728,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "service-medical:rec:return:-1",
          "portal": "service-medical:rec",
          "x": 855,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "service-medical:rec:return:1",
          "portal": "service-medical:rec",
          "x": 983,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function or subdivision reconstructed; individual attestation not established by the excerpts used",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "maintenance",
      "name": "Auxiliary gallery",
      "zone": "marion",
      "style": "industrial",
      "mode": "profile",
      "width": 1840,
      "depth": 180,
      "deck": "C-04",
      "motif": "auxiliary",
      "description": "A technical path links the machinery to the server bay. The manifold has a local valve and a timed leak.",
      "sourceStatus": "original-layout",
      "ambient": "amb_ship",
      "props": [
        {
          "id": "maintenance:prop:0",
          "type": "generator",
          "x": 390,
          "y": 15,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "maintenance:prop:1",
          "type": "pipe",
          "x": 790,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "maintenance:prop:2",
          "type": "rack",
          "x": 1240,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "maintenance:prop:3",
          "type": "valve",
          "x": 1580,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 3
        },
        {
          "id": "maintenance:dressing:0",
          "type": "cable",
          "x": 520,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "maintenance:dressing:1",
          "type": "vent",
          "x": 1020,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "v03-maintenance-0",
          "type": "serviceHatch",
          "x": 1200,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 0,
          "purpose": "Wall dressing; not presented as a usable passage."
        }
      ],
      "nodes": [],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "oth-annex-maintenance-0:b",
          "edge": "oth-annex-maintenance-0",
          "target": "engineering",
          "x": 110,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "oth-annex-maintenance-1:b",
          "edge": "oth-annex-maintenance-1",
          "target": "server",
          "x": 1730,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.34,
        "pools": [
          {
            "x": 405,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1343,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "oth-annex-maintenance-0:b:return:-1",
          "portal": "oth-annex-maintenance-0:b",
          "x": 40,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-maintenance-0:b:return:1",
          "portal": "oth-annex-maintenance-0:b",
          "x": 168,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-maintenance-1:b:return:-1",
          "portal": "oth-annex-maintenance-1:b",
          "x": 1660,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-maintenance-1:b:return:1",
          "portal": "oth-annex-maintenance-1:b",
          "x": 1788,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "original game annex, not a certified canonical room",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "drain",
      "name": "Settling channel",
      "zone": "mine",
      "style": "mine",
      "mode": "depth",
      "width": 2200,
      "depth": 180,
      "deck": "M-02B",
      "motif": "drain",
      "description": "A wet bypass links haulage to pumping. The front passage goes round the pressurised pipes.",
      "sourceStatus": "original-layout",
      "ambient": "amb_mine",
      "props": [
        {
          "id": "drain:prop:0",
          "type": "pump",
          "x": 390,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "drain:prop:1",
          "type": "pipe",
          "x": 810,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "drain:prop:2",
          "type": "minecart",
          "x": 1340,
          "y": 160,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "drain:prop:3",
          "type": "terminal",
          "x": 1820,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 3
        },
        {
          "id": "drain:dressing:0",
          "type": "rail",
          "x": 1060,
          "y": 165,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "drain:dressing:1",
          "type": "beam",
          "x": 1710,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        }
      ],
      "nodes": [],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "oth-annex-drain-0:b",
          "edge": "oth-annex-drain-0",
          "target": "haul",
          "x": 110,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "oth-annex-drain-1:b",
          "edge": "oth-annex-drain-1",
          "target": "pump",
          "x": 2090,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "service-mine:drain",
          "edge": "service-mine",
          "target": "vein",
          "kind": "door",
          "x": 395,
          "y": 88,
          "repair": "repair-mine",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.2,
        "pools": [
          {
            "x": 484,
            "y": 90,
            "radius": 300,
            "strength": 0.5
          },
          {
            "x": 1606,
            "y": 90,
            "radius": 330,
            "strength": 0.5
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "oth-annex-drain-0:b:return:-1",
          "portal": "oth-annex-drain-0:b",
          "x": 40,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-drain-0:b:return:1",
          "portal": "oth-annex-drain-0:b",
          "x": 168,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-drain-1:b:return:-1",
          "portal": "oth-annex-drain-1:b",
          "x": 2020,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-drain-1:b:return:1",
          "portal": "oth-annex-drain-1:b",
          "x": 2148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "service-mine:drain:return:-1",
          "portal": "service-mine:drain",
          "x": 325,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "service-mine:drain:return:1",
          "portal": "service-mine:drain",
          "x": 453,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "original game annex, not a certified canonical room",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "alcove",
      "name": "Remains alcove",
      "zone": "derelict",
      "style": "derelict",
      "mode": "depth",
      "width": 1940,
      "depth": 180,
      "deck": "X-03B",
      "motif": "alcove",
      "description": "A recess behind the rib structures. An opening joins the bypass; no human installation in the wall.",
      "sourceStatus": "original-layout",
      "ambient": "amb_mine",
      "props": [
        {
          "id": "alcove:prop:0",
          "type": "fossil",
          "x": 360,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "alcove:prop:1",
          "type": "rib",
          "x": 760,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "alcove:prop:2",
          "type": "resin",
          "x": 1190,
          "y": 155,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "alcove:prop:3",
          "type": "rock",
          "x": 1560,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 3
        },
        {
          "id": "alcove:dressing:0",
          "type": "rib",
          "x": 590,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "alcove:dressing:1",
          "type": "resin",
          "x": 1460,
          "y": 166,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "v03-alcove-0",
          "type": "bioTendrils",
          "x": 850,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0,
          "purpose": "Organic mass against the back; no industrial pipe."
        }
      ],
      "nodes": [],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "artNotes": "Background from y=0 of the play field; the HUD takes an outer strip. Objects and actors sorted by their feet, translucent foregrounds near the player.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "portals": [
        {
          "id": "oth-annex-alcove-0:b",
          "edge": "oth-annex-alcove-0",
          "target": "fossils",
          "x": 110,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "oth-annex-alcove-1:b",
          "edge": "oth-annex-alcove-1",
          "target": "bypass",
          "x": 1830,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": true,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.14,
        "pools": [
          {
            "x": 931,
            "y": 60,
            "radius": 280,
            "strength": 0.25
          }
        ]
      },
      "designV03": {
        "circulation": "Axis y=88 kept. Solid additions take the storage strips, not the thresholds.",
        "light": "Lighting is computed at the same coordinates as the visible beams.",
        "navigation": "Same collision footprint for player, companion and threat; going round via waypoints.",
        "fog": "The map's names and links stay hidden until the threshold is observed or visited."
      },
      "walls": [
        {
          "id": "oth-annex-alcove-0:b:return:-1",
          "portal": "oth-annex-alcove-0:b",
          "x": 40,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-alcove-0:b:return:1",
          "portal": "oth-annex-alcove-0:b",
          "x": 168,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-alcove-1:b:return:-1",
          "portal": "oth-annex-alcove-1:b",
          "x": 1760,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "oth-annex-alcove-1:b:return:1",
          "portal": "oth-annex-alcove-1:b",
          "x": 1888,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "original game annex, not a certified canonical room",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "return_gallery",
      "name": "Return gallery",
      "zone": "mine",
      "style": "mine",
      "mode": "depth",
      "width": 1980,
      "depth": 180,
      "deck": "M-11",
      "motif": "return",
      "description": "A broken pipe fills the return gutter. The rear walkway stays usable; in the foreground, footsteps stir water laden with dust.",
      "sourceStatus": "original-layout-v07",
      "ambient": "amb_mine",
      "props": [
        {
          "id": "return_gallery:v07:0",
          "type": "beam",
          "x": 300,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "return_gallery:v07:1",
          "type": "pipe",
          "x": 550,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "return_gallery:v07:2",
          "type": "barrel",
          "x": 650,
          "y": 165,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "return_gallery:v07:3",
          "type": "cableSpool",
          "x": 820,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "return_gallery:v07:4",
          "type": "beam",
          "x": 1110,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "return_gallery:v07:5",
          "type": "pipe",
          "x": 1340,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "return_gallery:v07:6",
          "type": "minecart",
          "x": 1640,
          "y": 14,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "return_gallery:v07:7",
          "type": "ore",
          "x": 1740,
          "y": 163,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "return_gallery:v07:8",
          "type": "portableLamp",
          "x": 920,
          "y": 155,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "return_gallery:v07:9",
          "type": "rail",
          "x": 1460,
          "y": 170,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "return_gallery:v07:10",
          "type": "vent",
          "x": 720,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "return_gallery:v07:11",
          "type": "crate",
          "x": 1760,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 2
        }
      ],
      "nodes": [],
      "portals": [
        {
          "id": "v07-haul-return:return_gallery",
          "edge": "v07-haul-return",
          "target": "haul",
          "x": 90,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "v07-return-exchange:return_gallery",
          "edge": "v07-return-exchange",
          "target": "exchanger",
          "x": 1890,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "v07-return-survey:return_gallery",
          "edge": "v07-return-survey",
          "target": "survey",
          "x": 1200,
          "y": 5,
          "kind": "door",
          "mount": {
            "type": "rear-wall",
            "organic": false,
            "depth": 0,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "lighting": {
        "ambient": 0.23,
        "pools": [
          {
            "x": 500,
            "y": 88,
            "radius": 330,
            "strength": 0.48
          },
          {
            "x": 1470,
            "y": 88,
            "radius": 330,
            "strength": 0.48
          }
        ]
      },
      "artNotes": "Original plan V0.7. Front/back strips dressed, no single pasted background. Water drawn at the gutter's coordinates. The player's feet decide the sorting.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "walls": [
        {
          "id": "v07-haul-return:return_gallery:return:-1",
          "portal": "v07-haul-return:return_gallery",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-haul-return:return_gallery:return:1",
          "portal": "v07-haul-return:return_gallery",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-return-exchange:return_gallery:return:-1",
          "portal": "v07-return-exchange:return_gallery",
          "x": 1820,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-return-exchange:return_gallery:return:1",
          "portal": "v07-return-exchange:return_gallery",
          "x": 1948,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "original game annex, not a certified canonical room",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "exchanger",
      "name": "Exchanger room",
      "zone": "mine",
      "style": "industrial",
      "mode": "depth",
      "width": 2240,
      "depth": 180,
      "deck": "M-12",
      "motif": "exchange",
      "description": "Two exchangers take the storage strips. The controls stay on the walkway; the flooded gutter runs down in the foreground. The pumping indicator measures the real cycle.",
      "sourceStatus": "original-layout-v07",
      "ambient": "amb_mine",
      "props": [
        {
          "id": "exchanger:v07:0",
          "type": "pump",
          "x": 340,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "exchanger:v07:1",
          "type": "generator",
          "x": 730,
          "y": 14,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "exchanger:v07:2",
          "type": "pipe",
          "x": 910,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "exchanger:v07:3",
          "type": "barrel",
          "x": 530,
          "y": 165,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "exchanger:v07:4",
          "type": "pump",
          "x": 1490,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "exchanger:v07:5",
          "type": "pipe",
          "x": 1760,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "exchanger:v07:6",
          "type": "valve",
          "x": 1590,
          "y": 164,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "exchanger:v07:7",
          "type": "workbench",
          "x": 1840,
          "y": 14,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "exchanger:v07:8",
          "type": "cableSpool",
          "x": 970,
          "y": 162,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "exchanger:v07:9",
          "type": "beam",
          "x": 160,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "exchanger:v07:10",
          "type": "beam",
          "x": 2090,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "exchanger:v07:11",
          "type": "extinguisher",
          "x": 2010,
          "y": 14,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "v09-exchanger-cart",
          "type": "oreTrolley",
          "x": 1350,
          "y": 135,
          "scale": 1,
          "solid": true,
          "variant": 1,
          "movable": "exchanger-cart",
          "purpose": "Moving obstacle held in both hands; persistent position, no crush damage."
        }
      ],
      "nodes": [],
      "portals": [
        {
          "id": "v07-return-exchange:exchanger",
          "edge": "v07-return-exchange",
          "target": "return_gallery",
          "x": 90,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "v07-exchange-vein:exchanger",
          "edge": "v07-exchange-vein",
          "target": "vein",
          "x": 2150,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "v07-store-exchange:exchanger",
          "edge": "v07-store-exchange",
          "target": "specimen_store",
          "x": 1820,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "service-vestibule",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "lighting": {
        "ambient": 0.3,
        "pools": [
          {
            "x": 500,
            "y": 88,
            "radius": 330,
            "strength": 0.48
          },
          {
            "x": 1730,
            "y": 88,
            "radius": 330,
            "strength": 0.48
          }
        ]
      },
      "artNotes": "Original plan V0.7. Front/back strips dressed, no single pasted background. Water drawn at the gutter's coordinates. The player's feet decide the sorting.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "walls": [
        {
          "id": "v07-return-exchange:exchanger:return:-1",
          "portal": "v07-return-exchange:exchanger",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-return-exchange:exchanger:return:1",
          "portal": "v07-return-exchange:exchanger",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-exchange-vein:exchanger:return:-1",
          "portal": "v07-exchange-vein:exchanger",
          "x": 2080,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-exchange-vein:exchanger:return:1",
          "portal": "v07-exchange-vein:exchanger",
          "x": 2208,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-store-exchange:exchanger:return:-1",
          "portal": "v07-store-exchange:exchanger",
          "x": 1750,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-store-exchange:exchanger:return:1",
          "portal": "v07-store-exchange:exchanger",
          "x": 1878,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "original game annex, not a certified canonical room",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "survey",
      "name": "Survey post",
      "zone": "mine",
      "style": "server",
      "mode": "profile",
      "width": 1810,
      "depth": 180,
      "deck": "M-13",
      "motif": "survey",
      "description": "A narrow post isolated from the pumps' noise: level screens, cable run and recording console. The reader receives a recovered unit, not a remote download.",
      "sourceStatus": "original-layout-v07",
      "ambient": "amb_mine",
      "props": [
        {
          "id": "survey:v07:0",
          "type": "rack",
          "x": 320,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "survey:v07:1",
          "type": "console",
          "x": 650,
          "y": 14,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "survey:v07:2",
          "type": "chair",
          "x": 730,
          "y": 160,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "survey:v07:3",
          "type": "terminal",
          "x": 1030,
          "y": 14,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "survey:v07:4",
          "type": "cable",
          "x": 860,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "survey:v07:5",
          "type": "cabinet",
          "x": 1300,
          "y": 160,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "survey:v07:6",
          "type": "rack",
          "x": 1500,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "survey:v07:7",
          "type": "pipe",
          "x": 480,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "survey:v07:8",
          "type": "vent",
          "x": 1190,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "survey:v07:9",
          "type": "bench",
          "x": 400,
          "y": 162,
          "scale": 1,
          "solid": false,
          "variant": 0
        }
      ],
      "nodes": [],
      "portals": [
        {
          "id": "v07-return-survey:survey",
          "edge": "v07-return-survey",
          "target": "return_gallery",
          "x": 90,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "v07-survey-store:survey",
          "edge": "v07-survey-store",
          "target": "specimen_store",
          "x": 1720,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "lighting": {
        "ambient": 0.3,
        "pools": [
          {
            "x": 500,
            "y": 88,
            "radius": 330,
            "strength": 0.48
          },
          {
            "x": 1300,
            "y": 88,
            "radius": 330,
            "strength": 0.48
          }
        ]
      },
      "artNotes": "Original plan V0.7. Front/back strips dressed, no single pasted background. Water drawn at the gutter's coordinates. The player's feet decide the sorting.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "walls": [
        {
          "id": "v07-return-survey:survey:return:-1",
          "portal": "v07-return-survey:survey",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-return-survey:survey:return:1",
          "portal": "v07-return-survey:survey",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-survey-store:survey:return:-1",
          "portal": "v07-survey-store:survey",
          "x": 1650,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-survey-store:survey:return:1",
          "portal": "v07-survey-store:survey",
          "x": 1778,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "original game annex, not a certified canonical room",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "specimen_store",
      "name": "Sample store",
      "zone": "mine",
      "style": "industrial",
      "mode": "depth",
      "width": 1990,
      "depth": 180,
      "deck": "M-14",
      "motif": "samples",
      "description": "Mineral cores under glass and a cabinet of recorders. No alien egg is displayed. The isolated cabinet stays locked until a dry level returns.",
      "sourceStatus": "original-layout-v07",
      "ambient": "amb_mine",
      "props": [
        {
          "id": "specimen_store:v07:0",
          "type": "sampleRack",
          "x": 330,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "specimen_store:v07:1",
          "type": "sampleRack",
          "x": 650,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "specimen_store:v07:2",
          "type": "sampleRack",
          "x": 1040,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "specimen_store:v07:3",
          "type": "sampleRack",
          "x": 1470,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "specimen_store:v07:4",
          "type": "cabinet",
          "x": 1180,
          "y": 162,
          "scale": 1,
          "solid": true,
          "variant": 1
        },
        {
          "id": "specimen_store:v07:5",
          "type": "crate",
          "x": 1630,
          "y": 165,
          "scale": 1,
          "solid": true,
          "variant": 2
        },
        {
          "id": "specimen_store:v07:6",
          "type": "pallet",
          "x": 730,
          "y": 164,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "specimen_store:v07:7",
          "type": "cable",
          "x": 1750,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "specimen_store:v07:8",
          "type": "portableLamp",
          "x": 930,
          "y": 14,
          "scale": 1,
          "solid": false,
          "variant": 2
        },
        {
          "id": "specimen_store:v07:9",
          "type": "barrel",
          "x": 1780,
          "y": 13,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "specimen_store:v07:10",
          "type": "vent",
          "x": 1370,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 1
        },
        {
          "id": "specimen_store:v07:11",
          "type": "beam",
          "x": 550,
          "y": 8,
          "scale": 1,
          "solid": false,
          "variant": 2
        }
      ],
      "nodes": [],
      "portals": [
        {
          "id": "v07-survey-store:specimen_store",
          "edge": "v07-survey-store",
          "target": "survey",
          "x": 90,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "v07-store-exchange:specimen_store",
          "edge": "v07-store-exchange",
          "target": "exchanger",
          "x": 1900,
          "y": 88,
          "kind": "door",
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "parallax": [
        {
          "layer": "far",
          "factor": 0.08
        },
        {
          "layer": "structure",
          "factor": 0.32
        },
        {
          "layer": "wall",
          "factor": 0.7
        },
        {
          "layer": "floor-and-actors",
          "factor": 1
        },
        {
          "layer": "foreground",
          "factor": 1.12
        }
      ],
      "lighting": {
        "ambient": 0.3,
        "pools": [
          {
            "x": 500,
            "y": 88,
            "radius": 330,
            "strength": 0.48
          },
          {
            "x": 1480,
            "y": 88,
            "radius": 330,
            "strength": 0.48
          }
        ]
      },
      "artNotes": "Original plan V0.7. Front/back strips dressed, no single pasted background. Water drawn at the gutter's coordinates. The player's feet decide the sorting.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "walls": [
        {
          "id": "v07-survey-store:specimen_store:return:-1",
          "portal": "v07-survey-store:specimen_store",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-survey-store:specimen_store:return:1",
          "portal": "v07-survey-store:specimen_store",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-store-exchange:specimen_store:return:-1",
          "portal": "v07-store-exchange:specimen_store",
          "x": 1830,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v07-store-exchange:specimen_store:return:1",
          "portal": "v07-store-exchange:specimen_store",
          "x": 1958,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "original game annex, not a certified canonical room",
        "layout": "original plan, not dimensioned",
        "source": null
      }
    },
    {
      "id": "boarding",
      "name": "Boarding vestibule",
      "width": 2440,
      "mode": "depth",
      "depth": 180,
      "deck": "D-01",
      "description": "Marion vestibule, benches fixed to the floor and racks. The accesses draw a continuous path to the airlock, the arm and then the Samson.",
      "zone": "marion",
      "style": "ship",
      "motif": "airlock",
      "sourceStatus": "source-place-original-layout",
      "ambient": "amb_ship",
      "props": [
        {
          "id": "boarding:v10:bench:510:15",
          "type": "bench",
          "x": 510,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "boarding:v10:bench:730:15",
          "type": "bench",
          "x": 730,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "boarding:v10:bench:1330:145",
          "type": "bench",
          "x": 1330,
          "y": 145,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "boarding:v10:rack:1910:12",
          "type": "rack",
          "x": 1910,
          "y": 12,
          "scale": 1,
          "solid": true,
          "variant": 0
        },
        {
          "id": "boarding:v10:strap:1750:140",
          "type": "strap",
          "x": 1750,
          "y": 140,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "boarding:v10:extinguisher:2060:15",
          "type": "extinguisher",
          "x": 2060,
          "y": 15,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "boarding:v10:terminal:320:18",
          "type": "terminal",
          "x": 320,
          "y": 18,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "boarding:v10:cabinet:1450:15",
          "type": "cabinet",
          "x": 1450,
          "y": 15,
          "scale": 1,
          "solid": true,
          "variant": 0
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 530,
          "y": 88
        },
        {
          "id": "b",
          "x": 1100,
          "y": 88
        },
        {
          "id": "c",
          "x": 1830,
          "y": 88
        }
      ],
      "portals": [
        {
          "id": "e12:boarding",
          "edge": "e12",
          "target": "hangar",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "v10-boarding-airlock:boarding",
          "edge": "v10-boarding-airlock",
          "target": "docking_airlock",
          "kind": "door",
          "x": 2350,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.34,
        "pools": [
          {
            "x": 450,
            "y": 80,
            "radius": 330,
            "strength": 0.5
          },
          {
            "x": 1990,
            "y": 80,
            "radius": 330,
            "strength": 0.45
          }
        ]
      },
      "parallax": [],
      "artNotes": "Original plan based on the functions attested in F02. No official dimensions.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "walls": [
        {
          "id": "e12:boarding:return:-1",
          "portal": "e12:boarding",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "e12:boarding:return:1",
          "portal": "e12:boarding",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v10-boarding-airlock:boarding:return:-1",
          "portal": "v10-boarding-airlock:boarding",
          "x": 2280,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v10-boarding-airlock:boarding:return:1",
          "portal": "v10-boarding-airlock:boarding",
          "x": 2408,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function/place attested in an excerpt",
        "layout": "original plan, not dimensioned",
        "source": "F02"
      }
    },
    {
      "id": "docking_airlock",
      "name": "Docking airlock",
      "width": 1480,
      "mode": "profile",
      "depth": 180,
      "deck": "D-02",
      "description": "Airlock between the vestibule and the arm. Two end bulkheads, pressure control and continuous floor.",
      "zone": "marion",
      "style": "ship",
      "motif": "airlock",
      "sourceStatus": "source-place-original-layout",
      "ambient": "amb_ship",
      "props": [
        {
          "id": "docking_airlock:v10:valve:440:15",
          "type": "valve",
          "x": 440,
          "y": 15,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "docking_airlock:v10:pipe:750:10",
          "type": "pipe",
          "x": 750,
          "y": 10,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "docking_airlock:v10:beacon:1150:15",
          "type": "beacon",
          "x": 1150,
          "y": 15,
          "scale": 1,
          "solid": false,
          "variant": 0
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 400,
          "y": 88
        },
        {
          "id": "b",
          "x": 740.0,
          "y": 88
        },
        {
          "id": "c",
          "x": 1060,
          "y": 88
        }
      ],
      "portals": [
        {
          "id": "v10-boarding-airlock:docking_airlock",
          "edge": "v10-boarding-airlock",
          "target": "boarding",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "v10-airlock-arm:docking_airlock",
          "edge": "v10-airlock-arm",
          "target": "docking_arm",
          "kind": "door",
          "x": 1390,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.34,
        "pools": [
          {
            "x": 450,
            "y": 80,
            "radius": 330,
            "strength": 0.5
          },
          {
            "x": 1030,
            "y": 80,
            "radius": 330,
            "strength": 0.45
          }
        ]
      },
      "parallax": [],
      "artNotes": "Original plan based on the functions attested in F02. No official dimensions.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "walls": [
        {
          "id": "v10-boarding-airlock:docking_airlock:return:-1",
          "portal": "v10-boarding-airlock:docking_airlock",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v10-boarding-airlock:docking_airlock:return:1",
          "portal": "v10-boarding-airlock:docking_airlock",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v10-airlock-arm:docking_airlock:return:-1",
          "portal": "v10-airlock-arm:docking_airlock",
          "x": 1320,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v10-airlock-arm:docking_airlock:return:1",
          "portal": "v10-airlock-arm:docking_airlock",
          "x": 1448,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function/place attested in an excerpt",
        "layout": "original plan, not dimensioned",
        "source": "F02"
      }
    },
    {
      "id": "docking_arm",
      "name": "Samson docking arm",
      "width": 1900,
      "mode": "profile",
      "depth": 180,
      "deck": "D-03",
      "description": "Closed gangway between the Marion's airlock and the Samson's hatch. Glazed segments and dock supports, no open exit to the void.",
      "zone": "marion",
      "style": "ship",
      "motif": "airlock",
      "sourceStatus": "source-place-original-layout",
      "ambient": "amb_ship",
      "props": [
        {
          "id": "docking_arm:v10:beam:420:12",
          "type": "beam",
          "x": 420,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "docking_arm:v10:beam:890:12",
          "type": "beam",
          "x": 890,
          "y": 12,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "docking_arm:v10:strap:1340:15",
          "type": "strap",
          "x": 1340,
          "y": 15,
          "scale": 1,
          "solid": false,
          "variant": 0
        },
        {
          "id": "docking_arm:v10:beacon:1520:15",
          "type": "beacon",
          "x": 1520,
          "y": 15,
          "scale": 1,
          "solid": false,
          "variant": 0
        }
      ],
      "nodes": [
        {
          "id": "a",
          "x": 400,
          "y": 88
        },
        {
          "id": "b",
          "x": 950.0,
          "y": 88
        },
        {
          "id": "c",
          "x": 1480,
          "y": 88
        }
      ],
      "portals": [
        {
          "id": "v10-airlock-arm:docking_arm",
          "edge": "v10-airlock-arm",
          "target": "docking_airlock",
          "kind": "door",
          "x": 90,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        },
        {
          "id": "v10-arm-samson:docking_arm",
          "edge": "v10-arm-samson",
          "target": "samson",
          "kind": "door",
          "x": 1810,
          "y": 88,
          "mount": {
            "type": "terminal-alcove",
            "organic": false,
            "depth": 60,
            "width": 116,
            "source": "geometry-reconstruction"
          }
        }
      ],
      "lighting": {
        "ambient": 0.34,
        "pools": [
          {
            "x": 450,
            "y": 80,
            "radius": 330,
            "strength": 0.5
          },
          {
            "x": 1450,
            "y": 80,
            "radius": 330,
            "strength": 0.45
          }
        ]
      },
      "parallax": [],
      "artNotes": "Original plan based on the functions attested in F02. No official dimensions.",
      "encounterNotes": "Geometry shared by player and AI; adjacent searches limited to explicitly allowed links.",
      "walls": [
        {
          "id": "v10-airlock-arm:docking_arm:return:-1",
          "portal": "v10-airlock-arm:docking_arm",
          "x": 20,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v10-airlock-arm:docking_arm:return:1",
          "portal": "v10-airlock-arm:docking_arm",
          "x": 148,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v10-arm-samson:docking_arm:return:-1",
          "portal": "v10-arm-samson:docking_arm",
          "x": 1740,
          "y": 0,
          "w": 12,
          "h": 60
        },
        {
          "id": "v10-arm-samson:docking_arm:return:1",
          "portal": "v10-arm-samson:docking_arm",
          "x": 1868,
          "y": 0,
          "w": 12,
          "h": 60
        }
      ],
      "fidelity": {
        "existence": "function/place attested in an excerpt",
        "layout": "original plan, not dimensioned",
        "source": "F02"
      }
    }
  ],
  "edges": [
    {
      "id": "e01",
      "a": "bridge",
      "b": "comms",
      "kind": "door",
      "minChapter": 0
    },
    {
      "id": "e02",
      "a": "bridge",
      "b": "junction",
      "kind": "door",
      "minChapter": 0
    },
    {
      "id": "e03",
      "a": "junction",
      "b": "engineering",
      "kind": "door",
      "minChapter": 0
    },
    {
      "id": "e04",
      "a": "junction",
      "b": "medical",
      "kind": "door",
      "minChapter": 0
    },
    {
      "id": "e05",
      "a": "junction",
      "b": "airlock",
      "kind": "door",
      "minChapter": 0
    },
    {
      "id": "e06",
      "a": "airlock",
      "b": "hangar",
      "kind": "door",
      "minChapter": 0
    },
    {
      "id": "e07",
      "a": "hangar",
      "b": "breach",
      "kind": "door",
      "minChapter": 1
    },
    {
      "id": "e08",
      "a": "engineering",
      "b": "workshop",
      "kind": "door",
      "minChapter": 0
    },
    {
      "id": "e09",
      "a": "engineering",
      "b": "server",
      "kind": "door",
      "minChapter": 0
    },
    {
      "id": "e10",
      "a": "hangar",
      "b": "dock",
      "kind": "door",
      "minChapter": 2
    },
    {
      "id": "e11",
      "a": "dock",
      "b": "narcissus",
      "kind": "door",
      "minChapter": 2
    },
    {
      "id": "e12",
      "a": "hangar",
      "b": "boarding",
      "kind": "door",
      "minChapter": 3
    },
    {
      "id": "e13",
      "a": "samson",
      "b": "cockpit",
      "kind": "door",
      "minChapter": 3
    },
    {
      "id": "e14",
      "a": "cockpit",
      "b": "landing",
      "kind": "shuttle",
      "minChapter": 5,
      "blockedChapters": [
        6,
        7,
        8,
        9,
        10
      ]
    },
    {
      "id": "e15",
      "a": "landing",
      "b": "control",
      "kind": "door",
      "minChapter": 5
    },
    {
      "id": "e16",
      "a": "control",
      "b": "stores",
      "kind": "door",
      "minChapter": 5
    },
    {
      "id": "e17",
      "a": "control",
      "b": "lift_top",
      "kind": "door",
      "minChapter": 5
    },
    {
      "id": "e18",
      "a": "lift_top",
      "b": "lift_bottom",
      "kind": "lift",
      "minChapter": 6,
      "blockedChapters": [
        7,
        8,
        9,
        10
      ]
    },
    {
      "id": "e19",
      "a": "lift_bottom",
      "b": "haul",
      "kind": "door",
      "minChapter": 6
    },
    {
      "id": "e20",
      "a": "haul",
      "b": "pump",
      "kind": "door",
      "minChapter": 6
    },
    {
      "id": "e21",
      "a": "haul",
      "b": "refuge",
      "kind": "door",
      "minChapter": 6
    },
    {
      "id": "e22",
      "a": "haul",
      "b": "vein",
      "kind": "door",
      "minChapter": 6
    },
    {
      "id": "e23",
      "a": "vein",
      "b": "fissure",
      "kind": "door",
      "minChapter": 7
    },
    {
      "id": "e24",
      "a": "fissure",
      "b": "vestibule",
      "kind": "door",
      "minChapter": 8
    },
    {
      "id": "e25",
      "a": "vestibule",
      "b": "fossils",
      "kind": "door",
      "minChapter": 8
    },
    {
      "id": "e26",
      "a": "fossils",
      "b": "eggs",
      "kind": "door",
      "minChapter": 8
    },
    {
      "id": "e27",
      "a": "eggs",
      "b": "bypass",
      "kind": "door",
      "minChapter": 9
    },
    {
      "id": "e28",
      "a": "bypass",
      "b": "lift_east",
      "kind": "door",
      "minChapter": 9
    },
    {
      "id": "e29",
      "a": "lift_east",
      "b": "stores",
      "kind": "lift",
      "minChapter": 10
    },
    {
      "id": "e30",
      "a": "hangar",
      "b": "hold",
      "kind": "door",
      "minChapter": 12
    },
    {
      "id": "e31",
      "a": "hold",
      "b": "medical",
      "kind": "door",
      "minChapter": 12
    },
    {
      "id": "e32",
      "a": "pump",
      "b": "vein",
      "kind": "door",
      "minChapter": 7
    },
    {
      "id": "oth-annex-rec-0",
      "a": "junction",
      "b": "rec",
      "minChapter": 0,
      "kind": "door"
    },
    {
      "id": "oth-annex-rec-1",
      "a": "workshop",
      "b": "rec",
      "minChapter": 0,
      "kind": "door"
    },
    {
      "id": "oth-annex-maintenance-0",
      "a": "engineering",
      "b": "maintenance",
      "minChapter": 1,
      "kind": "door"
    },
    {
      "id": "oth-annex-maintenance-1",
      "a": "server",
      "b": "maintenance",
      "minChapter": 3,
      "kind": "door"
    },
    {
      "id": "oth-annex-drain-0",
      "a": "haul",
      "b": "drain",
      "minChapter": 7,
      "kind": "door"
    },
    {
      "id": "oth-annex-drain-1",
      "a": "pump",
      "b": "drain",
      "minChapter": 7,
      "kind": "door"
    },
    {
      "id": "oth-annex-alcove-0",
      "a": "fossils",
      "b": "alcove",
      "minChapter": 8,
      "kind": "door"
    },
    {
      "id": "oth-annex-alcove-1",
      "a": "bypass",
      "b": "alcove",
      "minChapter": 9,
      "kind": "door"
    },
    {
      "id": "service-medical",
      "a": "rec",
      "b": "medical",
      "kind": "door",
      "minChapter": 0,
      "requiresRepair": "repair-medical"
    },
    {
      "id": "service-cargo",
      "a": "workshop",
      "b": "hangar",
      "kind": "door",
      "minChapter": 3,
      "requiresRepair": "repair-cargo"
    },
    {
      "id": "service-mine",
      "a": "drain",
      "b": "vein",
      "kind": "door",
      "minChapter": 7,
      "requiresRepair": "repair-mine"
    },
    {
      "id": "v07-haul-return",
      "a": "haul",
      "b": "return_gallery",
      "minChapter": 7,
      "kind": "door",
      "sourceStatus": "original-layout-v07"
    },
    {
      "id": "v07-return-exchange",
      "a": "return_gallery",
      "b": "exchanger",
      "minChapter": 7,
      "kind": "door",
      "sourceStatus": "original-layout-v07"
    },
    {
      "id": "v07-exchange-vein",
      "a": "exchanger",
      "b": "vein",
      "minChapter": 7,
      "kind": "door",
      "sourceStatus": "original-layout-v07",
      "requiresDrain": true
    },
    {
      "id": "v07-return-survey",
      "a": "return_gallery",
      "b": "survey",
      "minChapter": 7,
      "kind": "door",
      "sourceStatus": "original-layout-v07"
    },
    {
      "id": "v07-survey-store",
      "a": "survey",
      "b": "specimen_store",
      "minChapter": 7,
      "kind": "door",
      "sourceStatus": "original-layout-v07"
    },
    {
      "id": "v07-store-exchange",
      "a": "specimen_store",
      "b": "exchanger",
      "minChapter": 7,
      "kind": "door",
      "sourceStatus": "original-layout-v07"
    },
    {
      "id": "v10-boarding-airlock",
      "a": "boarding",
      "b": "docking_airlock",
      "kind": "door",
      "minChapter": 3
    },
    {
      "id": "v10-airlock-arm",
      "a": "docking_airlock",
      "b": "docking_arm",
      "kind": "door",
      "minChapter": 3
    },
    {
      "id": "v10-arm-samson",
      "a": "docking_arm",
      "b": "samson",
      "kind": "door",
      "minChapter": 3
    }
  ],
  "props": [
    {
      "id": "terminal",
      "label": "Fixed terminal",
      "width": 22,
      "height": 48,
      "scaleMeters": [
        0.7,
        1.5
      ],
      "placement": "Wall or plinth facing an accessible area.",
      "kind": "interaction",
      "rule": "Read, cut or reroute; screen above the hand.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "chair",
      "label": "Seat",
      "width": 19,
      "height": 32,
      "scaleMeters": [
        0.6,
        1
      ],
      "placement": "Facing a console, never in an opening.",
      "kind": "obstacle",
      "rule": "Narrow footprint, visible way round.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "console",
      "label": "Desk",
      "width": 51,
      "height": 35,
      "scaleMeters": [
        1.6,
        1.1
      ],
      "placement": "Control wall, clear in front.",
      "kind": "obstacle",
      "rule": "Power indicator and keypad separate.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "locker",
      "label": "Locker",
      "width": 26,
      "height": 64,
      "scaleMeters": [
        0.8,
        2
      ],
      "placement": "Against a bulkhead; door opens on the path side.",
      "kind": "cover",
      "rule": "Crouching close by, it masks the line of sight.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "bench",
      "label": "Bench",
      "width": 58,
      "height": 18,
      "scaleMeters": [
        1.8,
        0.55
      ],
      "placement": "Rest area, not at the foot of a ladder.",
      "kind": "cover",
      "rule": "Low hiding place, not invulnerable at full sprint.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "rack",
      "label": "Computer rack",
      "width": 32,
      "height": 77,
      "scaleMeters": [
        1,
        2.4
      ],
      "placement": "Technical wall, cable to the ceiling.",
      "kind": "cover",
      "rule": "High hiding place and local light source.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "cable",
      "label": "Cable bundle",
      "width": 51,
      "height": 10,
      "scaleMeters": [
        1.6,
        0.3
      ],
      "placement": "Fixed to a rail, never floating.",
      "kind": "decor",
      "rule": "Excluded from floor collisions.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "pipe",
      "label": "Pipe",
      "width": 83,
      "height": 8,
      "scaleMeters": [
        2.6,
        0.25
      ],
      "placement": "On walls and ceiling; joints aligned.",
      "kind": "decor",
      "rule": "The upper section doesn't block the feet.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "crate",
      "label": "Cargo crate",
      "width": 35,
      "height": 29,
      "scaleMeters": [
        1.1,
        0.9
      ],
      "placement": "Loading bay with full floor support.",
      "kind": "cover",
      "rule": "Can be gone round in depth, opaque silhouette.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "vent",
      "label": "Ventilation vent",
      "width": 29,
      "height": 19,
      "scaleMeters": [
        0.9,
        0.6
      ],
      "placement": "Bulkhead or ceiling; no opening onto a false floor.",
      "kind": "decor",
      "rule": "Local background noise.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "extinguisher",
      "label": "Extinguisher",
      "width": 8,
      "height": 21,
      "scaleMeters": [
        0.25,
        0.65
      ],
      "placement": "Wall bracket near electrical hazards.",
      "kind": "decor",
      "rule": "Vertical red silhouette and pictogram.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "generator",
      "label": "Generator",
      "width": 64,
      "height": 51,
      "scaleMeters": [
        2,
        1.6
      ],
      "placement": "Power room, technical access kept.",
      "kind": "cover",
      "rule": "Fixed mass and wires leading to the network.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "valve",
      "label": "Valve",
      "width": 14,
      "height": 21,
      "scaleMeters": [
        0.45,
        0.65
      ],
      "placement": "Fixed on a pipe.",
      "kind": "interaction",
      "rule": "Wheel and visual closure indicator.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "toolcart",
      "label": "Tool trolley",
      "width": 32,
      "height": 27,
      "scaleMeters": [
        1,
        0.85
      ],
      "placement": "Next to a workshop or equipment under repair.",
      "kind": "cover",
      "rule": "Wheels, drawers and tray distinct.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "pallet",
      "label": "Pallet",
      "width": 42,
      "height": 8,
      "scaleMeters": [
        1.3,
        0.25
      ],
      "placement": "Under the cargo and facing the dock.",
      "kind": "decor",
      "rule": "Low height; not an invisible wall.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "forklift",
      "label": "Forklift",
      "width": 80,
      "height": 70,
      "scaleMeters": [
        2.5,
        2.2
      ],
      "placement": "Cargo bay with turning radius.",
      "kind": "cover",
      "rule": "Mast, low forks, wheels, driving station.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "barrel",
      "label": "Industrial drum",
      "width": 19,
      "height": 30,
      "scaleMeters": [
        0.6,
        0.95
      ],
      "placement": "Grouped near the equipment it feeds.",
      "kind": "cover",
      "rule": "No systematic explosive barrel.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "debris",
      "label": "Structural debris",
      "width": 51,
      "height": 21,
      "scaleMeters": [
        1.6,
        0.65
      ],
      "placement": "In line with an impact or a collapse.",
      "kind": "cover",
      "rule": "Sloping edges and a way round.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "workbench",
      "label": "Workbench",
      "width": 58,
      "height": 32,
      "scaleMeters": [
        1.8,
        1
      ],
      "placement": "Workshop wall, tools above.",
      "kind": "cover",
      "rule": "Articulated lamp and worktop.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "medpod",
      "label": "Medical unit",
      "width": 74,
      "height": 38,
      "scaleMeters": [
        2.3,
        1.2
      ],
      "placement": "Powered infirmary, side access.",
      "kind": "cover",
      "rule": "Transparent hood, separate arms and pipes.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "bed",
      "label": "Bunk",
      "width": 64,
      "height": 22,
      "scaleMeters": [
        2,
        0.7
      ],
      "placement": "Medical or rest room.",
      "kind": "cover",
      "rule": "Non-random bedding; passage kept.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "cabinet",
      "label": "Medical cabinet",
      "width": 27,
      "height": 54,
      "scaleMeters": [
        0.85,
        1.7
      ],
      "placement": "Near a care station.",
      "kind": "cover",
      "rule": "Glass doors and internal compartments.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "cryopod",
      "label": "Stasis pod",
      "width": 80,
      "height": 45,
      "scaleMeters": [
        2.5,
        1.4
      ],
      "placement": "Shuttle, supports and umbilical identifiable.",
      "kind": "cover",
      "rule": "Sloping hood, lock and soft glow.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "catbox",
      "label": "Jones's secure crate",
      "width": 21,
      "height": 18,
      "scaleMeters": [
        0.65,
        0.55
      ],
      "placement": "Safe alcove of the Narcissus.",
      "kind": "decor",
      "rule": "Jones stays out of combat; no sacrifice objective.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "strap",
      "label": "Tie-down",
      "width": 58,
      "height": 5,
      "scaleMeters": [
        1.8,
        0.15
      ],
      "placement": "Fixed to the floor rings of the hold.",
      "kind": "decor",
      "rule": "Must follow the pallets and not cross the feet.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "beacon",
      "label": "Beacon",
      "width": 8,
      "height": 42,
      "scaleMeters": [
        0.25,
        1.3
      ],
      "placement": "Edge of a platform or dangerous passage.",
      "kind": "decor",
      "rule": "Fixed light, no forced flash.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "cell",
      "label": "Power cell",
      "width": 38,
      "height": 24,
      "scaleMeters": [
        1.2,
        0.75
      ],
      "placement": "Insulating cradle in the store.",
      "kind": "interaction",
      "rule": "Carried object fixed to the hands after collection.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "winch",
      "label": "Winch",
      "width": 54,
      "height": 48,
      "scaleMeters": [
        1.7,
        1.5
      ],
      "placement": "At the head or on the side of a shaft.",
      "kind": "cover",
      "rule": "Cable linked to the cage and consistent axis.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "beam",
      "label": "Prop",
      "width": 13,
      "height": 86,
      "scaleMeters": [
        0.4,
        2.7
      ],
      "placement": "Rock or crossbeam, never in the middle of a door.",
      "kind": "decor",
      "rule": "Load-bearing structure up to the ceiling.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "rail",
      "label": "Mine rail",
      "width": 96,
      "height": 3,
      "scaleMeters": [
        3,
        0.08
      ],
      "placement": "Aligned with the gallery and the cart.",
      "kind": "decor",
      "rule": "Drawn on the floor, no collision wall.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "minecart",
      "label": "Mine skip",
      "width": 58,
      "height": 37,
      "scaleMeters": [
        1.8,
        1.15
      ],
      "placement": "Aligned on rails.",
      "kind": "cover",
      "rule": "Wheels, bin and ore visible.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "ore",
      "label": "Extracted trimonite",
      "width": 35,
      "height": 21,
      "scaleMeters": [
        1.1,
        0.65
      ],
      "placement": "Skip or working face.",
      "kind": "cover",
      "rule": "Dense mineral; no magic power.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "pump",
      "label": "Pump",
      "width": 64,
      "height": 48,
      "scaleMeters": [
        2,
        1.5
      ],
      "placement": "Wet network with inlet and outlet.",
      "kind": "cover",
      "rule": "Two connected pipes and a gauge.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "drill",
      "label": "Drill",
      "width": 102,
      "height": 64,
      "scaleMeters": [
        3.2,
        2
      ],
      "placement": "Facing the rock of the working face.",
      "kind": "cover",
      "rule": "Tracks, arm, cutting head and engine.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "rock",
      "label": "Rock block",
      "width": 45,
      "height": 45,
      "scaleMeters": [
        1.4,
        1.4
      ],
      "placement": "Floor of a natural gallery.",
      "kind": "cover",
      "rule": "Deterministic variants; no rock in the infirmary.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "rib",
      "label": "Hull rib",
      "width": 32,
      "height": 90,
      "scaleMeters": [
        1,
        2.8
      ],
      "placement": "Continuous alien architecture.",
      "kind": "decor",
      "rule": "Load-bearing curve, not recoloured human furniture.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "resin",
      "label": "Resin",
      "width": 32,
      "height": 48,
      "scaleMeters": [
        1,
        1.5
      ],
      "placement": "Fixed to the wall, the floor or a rib.",
      "kind": "cover",
      "rule": "Organic swirls with anchoring.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "fossil",
      "label": "Non-human remains",
      "width": 58,
      "height": 35,
      "scaleMeters": [
        1.8,
        1.1
      ],
      "placement": "Stratum or alcove, archaeological treatment.",
      "kind": "cover",
      "rule": "Visual interpretation; species not identified.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "egg",
      "label": "Egg",
      "width": 26,
      "height": 34,
      "scaleMeters": [
        0.8,
        1.05
      ],
      "placement": "Organic niche with clearance around it.",
      "kind": "hazard",
      "rule": "Activated only by proximity, telegraphed.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design"
    },
    {
      "id": "hideNiche",
      "width": 68,
      "height": 106,
      "solid": false,
      "role": "Hiding-place marker accessible nearby; doesn't replace a collision.",
      "label": "Concealment alcove",
      "kind": "interaction",
      "placement": "Hiding-place marker accessible nearby; doesn't replace a collision.",
      "rule": "Hiding-place marker accessible nearby; doesn't replace a collision.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design",
      "scaleMeters": [
        2.12,
        3.31
      ]
    },
    {
      "id": "cableSpool",
      "width": 56,
      "height": 50,
      "solid": true,
      "role": "Technical store reserved for human quarters.",
      "label": "Cable drum",
      "kind": "obstacle",
      "placement": "Technical store reserved for human quarters.",
      "rule": "Technical store reserved for human quarters.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design",
      "scaleMeters": [
        1.75,
        1.56
      ]
    },
    {
      "id": "sampleRack",
      "width": 58,
      "height": 66,
      "solid": true,
      "role": "Sampling at the working face.",
      "label": "Sample rack",
      "kind": "obstacle",
      "placement": "Sampling at the working face.",
      "rule": "Sampling at the working face.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design",
      "scaleMeters": [
        1.81,
        2.06
      ]
    },
    {
      "id": "portableLamp",
      "width": 30,
      "height": 71,
      "solid": false,
      "role": "Local light source matching the visibility calculation.",
      "label": "Work beacon",
      "kind": "interaction",
      "placement": "Local light source matching the visibility calculation.",
      "rule": "Local light source matching the visibility calculation.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design",
      "scaleMeters": [
        0.94,
        2.22
      ]
    },
    {
      "id": "bioTendrils",
      "width": 87,
      "height": 81,
      "solid": true,
      "role": "Organic mass against the back; no industrial pipe.",
      "label": "Rib anchoring",
      "kind": "obstacle",
      "placement": "Organic mass against the back; no industrial pipe.",
      "rule": "Organic mass against the back; no industrial pipe.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design",
      "scaleMeters": [
        2.72,
        2.53
      ]
    },
    {
      "id": "serviceHatch",
      "width": 82,
      "height": 91,
      "solid": false,
      "role": "Wall dressing; not presented as a usable passage.",
      "label": "Service hatch",
      "kind": "interaction",
      "placement": "Wall dressing; not presented as a usable passage.",
      "rule": "Wall dressing; not presented as a usable passage.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design",
      "scaleMeters": [
        2.56,
        2.84
      ]
    },
    {
      "id": "supplyChest",
      "width": 43,
      "height": 31,
      "solid": false,
      "role": "Lid open and contents removed after collection.",
      "label": "Supply crate",
      "kind": "interaction",
      "placement": "Lid open and contents removed after collection.",
      "rule": "Lid open and contents removed after collection.",
      "artStatus": "procedural-original",
      "sourceStatus": "game-design",
      "scaleMeters": [
        1.34,
        0.97
      ]
    },
    {
      "id": "serviceTrolley",
      "label": "Mobile maintenance trolley",
      "width": 64,
      "height": 56,
      "scaleMeters": [
        2,
        1.75
      ],
      "placement": "Marked handling area of the human quarters.",
      "kind": "cover",
      "rule": "Wheels, brakes and two handles. The trolley's position drives the drawing, the collision and the occlusion.",
      "artStatus": "procedural-original",
      "sourceStatus": "original-gameplay-v09"
    },
    {
      "id": "oreTrolley",
      "label": "Mobile handling skip",
      "width": 84,
      "height": 64,
      "scaleMeters": [
        2.625,
        2
      ],
      "placement": "Marked handling area of the human quarters.",
      "kind": "cover",
      "rule": "Wheels, brakes and two handles. The trolley's position drives the drawing, the collision and the occlusion.",
      "artStatus": "procedural-original",
      "sourceStatus": "original-gameplay-v09"
    }
  ],
  "chapters": [
    {
      "id": "oth-c01",
      "index": 0,
      "title": "Silence on the line",
      "actor": "hoop",
      "startRoom": "bridge",
      "objectives": [
        {
          "id": "oth-c01-o1",
          "room": "bridge",
          "node": "a",
          "action": "inspect",
          "label": "Check the link with the mine",
          "hint": "Read the navigation board.",
          "after": "The Marion no longer receives the ground teams.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c01-o2",
          "room": "comms",
          "node": "b",
          "action": "circuit",
          "label": "Restore the local relay",
          "hint": "Separate the beacon from the damaged line.",
          "after": "The range is short. Someone must still be able to hear us.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c01-o3",
          "room": "engineering",
          "node": "c",
          "action": "repair",
          "label": "Stabilise the backup bus",
          "hint": "Work at the distribution panel.",
          "after": "The power holds. For now.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 0,
      "intro": "Read the navigation board."
    },
    {
      "id": "oth-c02",
      "index": 1,
      "title": "The Delilah",
      "actor": "hoop",
      "startRoom": "engineering",
      "objectives": [
        {
          "id": "oth-c02-o1",
          "room": "airlock",
          "node": "b",
          "action": "valve",
          "label": "Isolate the dock pipes",
          "hint": "Close the valve, without emptying the breathable reserve.",
          "after": "The dock pipe is isolated.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c02-o2",
          "room": "breach",
          "node": "a",
          "action": "seal",
          "label": "Close the impact bulkhead",
          "hint": "The plates protect from the blast, not from the creature.",
          "after": "The breach is behind the bulkhead.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c02-o3",
          "room": "hangar",
          "node": "c",
          "action": "inspect",
          "label": "Check the Samson's docking",
          "hint": "Approach the cargo desk.",
          "after": "The Samson is still holding at the dock. Its interior isn't safe.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 0,
      "intro": "Close the valve, without emptying the breathable reserve."
    },
    {
      "id": "oth-c03",
      "index": 2,
      "title": "A drifting shuttle",
      "actor": "ripley",
      "startRoom": "hangar",
      "objectives": [
        {
          "id": "oth-c03-o1",
          "room": "dock",
          "node": "b",
          "action": "circuit",
          "label": "Power the docking collar",
          "hint": "Favour the locks, not the loading.",
          "after": "The passage is powered.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c03-o2",
          "room": "narcissus",
          "node": "a",
          "action": "inspect",
          "label": "Check the cryostasis",
          "hint": "Jones's crate stays closed and secure.",
          "after": "Jones stays here, sheltered.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c03-o3",
          "room": "medical",
          "node": "b",
          "action": "inspect",
          "label": "Collect the field kit",
          "hint": "The medical area gives a recovery point.",
          "after": "We'll go down equipped, not armed like a squad.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 0,
      "intro": "Favour the locks, not the loading."
    },
    {
      "id": "oth-c04",
      "index": 3,
      "title": "What we have left",
      "actor": "hoop",
      "startRoom": "medical",
      "objectives": [
        {
          "id": "oth-c04-o1",
          "room": "workshop",
          "node": "a",
          "action": "repair",
          "label": "Prepare the torch",
          "hint": "The jet pushes back briefly; it isn't a heavy weapon.",
          "after": "The tank is full. Avoid long bursts.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c04-o2",
          "room": "server",
          "node": "b",
          "action": "inspect",
          "label": "Read the shuttle's diagnostics",
          "hint": "Don't accept a network status as physical proof.",
          "after": "A compatible cell is missing.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c04-o3",
          "room": "samson",
          "node": "a",
          "action": "seal",
          "label": "Separate the cargo bays",
          "hint": "One compartment at a time.",
          "after": "The first bay is closed.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 1,
      "intro": "The jet pushes back briefly; it isn't a heavy weapon."
    },
    {
      "id": "oth-c05",
      "index": 4,
      "title": "The Samson's vestibule",
      "actor": "ripley",
      "startRoom": "boarding",
      "objectives": [
        {
          "id": "oth-c05-o1",
          "room": "boarding",
          "node": "b",
          "action": "lure",
          "label": "Draw the contact out of the vestibule",
          "hint": "Keep the rear doors accessible.",
          "after": "The contact leaves the seats; a fallback passage opens.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c05-o2",
          "room": "boarding",
          "node": "c",
          "action": "seal",
          "label": "Isolate the damaged vestibule",
          "hint": "Reach the control before resetting the Samson.",
          "after": "The vestibule is isolated. The damaged windows stay behind the bulkhead.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c05-o3",
          "room": "cockpit",
          "node": "b",
          "action": "circuit",
          "label": "Reset the flight control",
          "hint": "Navigation must stay isolated from the Marion's network.",
          "after": "The local control responds.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 1,
      "intro": "Place a decoy and leave a way back."
    },
    {
      "id": "oth-c06",
      "index": 5,
      "title": "Under the storm",
      "actor": "hoop",
      "startRoom": "cockpit",
      "objectives": [
        {
          "id": "oth-c06-o1",
          "room": "cockpit",
          "node": "c",
          "action": "repair",
          "label": "Prepare the descent",
          "hint": "Check the controls before the transfer.",
          "after": "The route to LV-178 is open.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c06-o2",
          "room": "landing",
          "node": "b",
          "action": "inspect",
          "label": "Read the concession beacons",
          "hint": "Look for the post behind the airlock.",
          "after": "The beacons still draw a route.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c06-o3",
          "room": "control",
          "node": "a",
          "action": "circuit",
          "label": "Power the post back up",
          "hint": "Power the shaft from the local backup.",
          "after": "The gallery map is readable.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 1,
      "intro": "Check the controls before the transfer."
    },
    {
      "id": "oth-c07",
      "index": 6,
      "title": "The main shaft",
      "actor": "hoop",
      "startRoom": "control",
      "objectives": [
        {
          "id": "oth-c07-o1",
          "room": "lift_top",
          "node": "b",
          "action": "repair",
          "label": "Unlock the cage",
          "hint": "Check the service brake before the descent.",
          "after": "The cage can go down.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c07-o2",
          "room": "lift_bottom",
          "node": "a",
          "action": "inspect",
          "label": "Get out of the damaged cage",
          "hint": "The second shaft must offer another way out.",
          "after": "Going back up by this cage is compromised.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c07-o3",
          "room": "haul",
          "node": "b",
          "action": "circuit",
          "label": "Restore the mine markers",
          "hint": "The markers don't put the winch back in service.",
          "after": "The beacons point to the east gallery.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 2,
      "intro": "Check the service brake before the descent."
    },
    {
      "id": "oth-c08",
      "index": 7,
      "title": "The rock is shifting",
      "actor": "hoop",
      "startRoom": "haul",
      "objectives": [
        {
          "id": "oth-c08-o1",
          "room": "pump",
          "node": "a",
          "action": "valve",
          "label": "Purge the manifold",
          "hint": "The gauge drops only on the right pipe.",
          "after": "The passage is no longer under pressure.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c08-o2",
          "room": "refuge",
          "node": "b",
          "action": "inspect",
          "label": "Take the shelter's supplies",
          "hint": "A quiet detour lets you prepare what comes next.",
          "after": "Supplies. Not enough to stay.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c08-o3",
          "room": "vein",
          "node": "c",
          "action": "repair",
          "label": "Move the drill arm aside",
          "hint": "The machine must stay against the working face.",
          "after": "A fault runs behind the drill.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 2,
      "intro": "The gauge drops only on the right pipe."
    },
    {
      "id": "oth-c09",
      "index": 8,
      "title": "Under the mine",
      "actor": "ripley",
      "startRoom": "vein",
      "objectives": [
        {
          "id": "oth-c09-o1",
          "room": "fissure",
          "node": "b",
          "action": "inspect",
          "label": "Follow the opening in the rock",
          "hint": "The human props stop here.",
          "after": "The hull doesn't belong to the concession.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c09-o2",
          "room": "vestibule",
          "node": "a",
          "action": "inspect",
          "label": "Locate the wreck's accesses",
          "hint": "Look at the volumes before going on.",
          "after": "There's still a passage between the ribs.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c09-o3",
          "room": "fossils",
          "node": "b",
          "action": "inspect",
          "label": "Document the remains",
          "hint": "Don't give a certain name to what isn't certain.",
          "after": "These remains aren't human.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 2,
      "intro": "The human props stop here."
    },
    {
      "id": "oth-c10",
      "index": 9,
      "title": "Don't wake them",
      "actor": "ripley",
      "startRoom": "fossils",
      "objectives": [
        {
          "id": "oth-c10-o1",
          "room": "eggs",
          "node": "a",
          "action": "lure",
          "label": "Clear the chamber passage",
          "hint": "A decoy draws the adult away, not the eggs.",
          "after": "The corridor clears for a few moments.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c10-o2",
          "room": "eggs",
          "node": "c",
          "action": "inspect",
          "label": "Identify the service passage",
          "hint": "Go round the niches; save your fire.",
          "after": "The hull seam leads to the mine.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c10-o3",
          "room": "bypass",
          "node": "b",
          "action": "seal",
          "label": "Seal the passage behind the group",
          "hint": "The bulkhead doesn't make the hive a safe place.",
          "after": "The passage is closed. We have to go on.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 3,
      "intro": "A decoy draws the adult away, not the eggs."
    },
    {
      "id": "oth-c11",
      "index": 10,
      "title": "The second cage",
      "actor": "hoop",
      "startRoom": "bypass",
      "objectives": [
        {
          "id": "oth-c11-o1",
          "room": "lift_east",
          "node": "a",
          "action": "repair",
          "label": "Reset the cage brake",
          "hint": "This cage is separate from the main shaft's.",
          "after": "Going back up is possible by this shaft.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c11-o2",
          "room": "stores",
          "node": "b",
          "action": "carry",
          "label": "Take a compatible cell",
          "hint": "Carrying a load rules out sprinting.",
          "after": "The cell is fixed to the harness.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c11-o3",
          "room": "control",
          "node": "c",
          "action": "install",
          "label": "Connect the transport cradle",
          "hint": "Don't use up the cell in the post's network.",
          "after": "The cell is ready for the return.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 3,
      "intro": "This cage is separate from the main shaft's."
    },
    {
      "id": "oth-c12",
      "index": 11,
      "title": "Leave the concession",
      "actor": "hoop",
      "startRoom": "control",
      "objectives": [
        {
          "id": "oth-c12-o1",
          "room": "stores",
          "node": "a",
          "action": "circuit",
          "label": "Isolate the condemned stores",
          "hint": "The backup cell stays on its cradle.",
          "after": "The abandon sequence is armed.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c12-o2",
          "room": "landing",
          "node": "c",
          "action": "seal",
          "label": "Close the last access to the site",
          "hint": "The map keeps the abandoned places.",
          "after": "The concession is no longer a fallback route.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c12-o3",
          "room": "cockpit",
          "node": "a",
          "action": "repair",
          "label": "Reach orbit",
          "hint": "Use the transfer passage to the Samson.",
          "after": "The Marion is still drifting.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 3,
      "intro": "The backup cell stays on its cradle."
    },
    {
      "id": "oth-c13",
      "index": 12,
      "title": "The remaining passenger",
      "actor": "hoop",
      "startRoom": "cockpit",
      "objectives": [
        {
          "id": "oth-c13-o1",
          "room": "hangar",
          "node": "b",
          "action": "inspect",
          "label": "Check the tracks on the dock",
          "hint": "Don't mistake silence for absence.",
          "after": "Something stayed aboard.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c13-o2",
          "room": "hold",
          "node": "a",
          "action": "lure",
          "label": "Draw the presence into the hold",
          "hint": "Keep the bulkhead control between you and it.",
          "after": "The decoy echoes in the cargo.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c13-o3",
          "room": "hold",
          "node": "c",
          "action": "seal",
          "label": "Seal the quarantine hold",
          "hint": "Containment removes this threat from the sector.",
          "after": "The hold is lost. The route to the infirmary stays clear.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 3,
      "intro": "Don't mistake silence for absence."
    },
    {
      "id": "oth-c14",
      "index": 13,
      "title": "The infirmary isn't responding",
      "actor": "hoop",
      "startRoom": "hold",
      "objectives": [
        {
          "id": "oth-c14-o1",
          "room": "medical",
          "node": "a",
          "action": "repair",
          "label": "Restore medical power",
          "hint": "The physical backup is independent of the terminal.",
          "after": "The care equipment is powered.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c14-o2",
          "room": "medical",
          "node": "c",
          "action": "inspect",
          "label": "Go with Ripley to the medical unit",
          "hint": "Stay by the unit until the programme ends.",
          "after": "The unit's programme is over. Ripley is still unconscious.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c14-o3",
          "room": "medical",
          "node": "b",
          "action": "inspect",
          "label": "Check the medical unit's alert",
          "hint": "Go back to the medical desk, near the bed.",
          "after": "The network has taken control again. Kasyanov no longer responds. Ripley must be evacuated.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 3,
      "intro": "The physical backup is independent of the terminal."
    },
    {
      "id": "oth-c15",
      "index": 14,
      "title": "Cut Ash off",
      "actor": "hoop",
      "startRoom": "server",
      "objectives": [
        {
          "id": "oth-c15-o1",
          "room": "narcissus",
          "node": "b",
          "action": "install",
          "label": "Settle Ripley and the return cell",
          "hint": "Reach the Narcissus carrying Ripley. Sprinting is unavailable.",
          "after": "Ripley is in stasis with Jones. The return cell is connected.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c15-o2",
          "room": "narcissus",
          "node": "c",
          "action": "purge",
          "label": "Purge Ash's copy",
          "hint": "The local purifier must be isolated from the network before starting the purge.",
          "after": "Ash no longer responds. The automatic clamp control doesn't work.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c15-o3",
          "room": "dock",
          "node": "c",
          "action": "inspect",
          "label": "Check the docking locks",
          "hint": "The automatic control is still blocked.",
          "after": "The release will have to be manual.",
          "hold": 0.65,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 3,
      "intro": "Confirm the local isolation before the purge."
    },
    {
      "id": "oth-c16",
      "index": 15,
      "title": "Last transmission",
      "actor": "hoop",
      "startRoom": "dock",
      "objectives": [
        {
          "id": "oth-c16-o1",
          "room": "dock",
          "node": "a",
          "action": "release",
          "label": "Release the Narcissus",
          "hint": "The control is on the Marion. Ripley and Jones stay in the shuttle.",
          "after": "The shuttle moves away. You must reach the Samson.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c16-o2",
          "room": "samson",
          "node": "b",
          "action": "repair",
          "label": "Close up the Samson",
          "hint": "Prepare the last cabin still accessible.",
          "after": "The hull holds. So does the radio.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        },
        {
          "id": "oth-c16-o3",
          "room": "cockpit",
          "node": "c",
          "action": "transmit",
          "label": "Send a distress call",
          "hint": "No future rescue is claimed.",
          "after": "The message goes out. No answer, for now.",
          "hold": 1.25,
          "sourceStatus": "original-gameplay"
        }
      ],
      "sourceStatus": "original-adaptation-sequence",
      "threat": 3,
      "intro": "The control is on the Marion. Ripley and Jones stay in the shuttle."
    }
  ],
  "cast": [
    {
      "id": "hoop",
      "name": "Chris “Hoop” Hooper",
      "role": "Engineer / protagonist",
      "design": "Repairs, transport, reading the networks. The player keeps the same survival tools.",
      "status": "source-character",
      "sources": [
        "S1",
        "S3"
      ],
      "appearanceStatus": "provisional visual interpretation"
    },
    {
      "id": "ripley",
      "name": "Ellen Ripley",
      "role": "Protagonist",
      "design": "Exploration and containment sequences. No invulnerability; failure then a retry rather than a new canonical death.",
      "status": "source-character",
      "sources": [
        "S1",
        "S3"
      ],
      "appearanceStatus": "provisional visual interpretation"
    },
    {
      "id": "ash",
      "name": "Ash",
      "role": "Computer antagonist",
      "design": "Actions on the network and the systems, no synthetic body added. New messages, never presented as quotes.",
      "status": "source-character",
      "sources": [
        "S3",
        "S4"
      ]
    },
    {
      "id": "kasyanov",
      "name": "Kasyanov",
      "role": "Crew — medical",
      "design": "Scripted presences and tracked losses; provisional civilian visual model, full choreography not delivered.",
      "status": "source-character",
      "sources": [
        "S3"
      ],
      "appearanceStatus": "provisional visual interpretation"
    },
    {
      "id": "sneddon",
      "name": "Sneddon",
      "role": "Crew",
      "design": "The story's consequences kept in the file, without offering a universal cure.",
      "status": "source-character",
      "sources": [
        "S3"
      ],
      "appearanceStatus": "provisional visual interpretation"
    },
    {
      "id": "baxter",
      "name": "Baxter",
      "role": "Crew",
      "design": "Scripted presence and physical escort from the shelter to the working face in V0.3; no future survival status invented.",
      "status": "source-character",
      "sources": [
        "S3"
      ],
      "appearanceStatus": "provisional visual interpretation"
    },
    {
      "id": "lachance",
      "name": "Lachance",
      "role": "Crew — piloting",
      "design": "The shuttle is a linked place, not a free combat vehicle.",
      "status": "source-character",
      "sources": [
        "S3"
      ],
      "appearanceStatus": "provisional visual interpretation"
    },
    {
      "id": "welford",
      "name": "Welford",
      "role": "Crew",
      "design": "Scripted presences and tracked losses; provisional civilian visual model, full choreography not delivered.",
      "status": "source-character",
      "sources": [
        "S3"
      ],
      "appearanceStatus": "provisional visual interpretation"
    },
    {
      "id": "powell",
      "name": "Powell",
      "role": "Crew",
      "design": "Scripted presences and tracked losses; provisional civilian visual model, full choreography not delivered.",
      "status": "source-character",
      "sources": [
        "S3"
      ],
      "appearanceStatus": "provisional visual interpretation"
    },
    {
      "id": "garcia",
      "name": "Garcia",
      "role": "Crew",
      "design": "Scripted presences and tracked losses; provisional civilian visual model, full choreography not delivered.",
      "status": "source-character",
      "sources": [
        "S3"
      ],
      "appearanceStatus": "provisional visual interpretation"
    },
    {
      "id": "jones",
      "name": "Jones",
      "role": "Protected passenger",
      "design": "Stays in the Narcissus; no enemies and no damage in its space.",
      "status": "source-character",
      "sources": [
        "S3"
      ]
    },
    {
      "id": "jordan",
      "name": "Lucy Jordan",
      "role": "Command",
      "sourceStatus": "source-character",
      "appearanceStatus": "provisional visual interpretation"
    }
  ],
  "codex": [
    {
      "id": "cast-hoop",
      "category": "Crew",
      "title": "Chris “Hoop” Hooper",
      "summary": "Engineer / protagonist",
      "text": "The repairs go through him. When the central controls become doubtful, there are still the local circuits and whatever can be fixed by hand.",
      "unlockRoom": "bridge",
      "sourceStatus": "source-character",
      "sources": [
        "S1",
        "S3"
      ],
      "productionNote": "Repairs, transport, reading the networks. The player keeps the same survival tools."
    },
    {
      "id": "cast-ripley",
      "category": "Crew",
      "title": "Ellen Ripley",
      "summary": "Protagonist",
      "text": "She knows the threat the others are still trying to understand. That knowledge helps choose a way out; it makes no passage safe.",
      "unlockRoom": "bridge",
      "sourceStatus": "source-character",
      "sources": [
        "S1",
        "S3"
      ],
      "productionNote": "Exploration and containment sequences. No invulnerability; failure then a retry rather than a new canonical death."
    },
    {
      "id": "cast-ash",
      "category": "Crew",
      "title": "Ash",
      "summary": "Computer antagonist",
      "text": "A network instruction isn't proof of safety. Isolate the link before trusting an order that seems too convenient.",
      "unlockRoom": "bridge",
      "sourceStatus": "source-character",
      "sources": [
        "S3",
        "S4"
      ],
      "productionNote": "Actions on the network and the systems, no synthetic body added. New messages, never presented as quotes."
    },
    {
      "id": "cast-kasyanov",
      "category": "Crew",
      "title": "Kasyanov",
      "summary": "Crew — medical",
      "text": "The infirmary depends as much on its instruments as on its power. A powered device can still receive a dangerous command.",
      "unlockRoom": "bridge",
      "sourceStatus": "source-character",
      "sources": [
        "S3"
      ],
      "productionNote": "Narrative presence in the file. No full companion AI delivered in this version."
    },
    {
      "id": "cast-sneddon",
      "category": "Crew",
      "title": "Sneddon",
      "summary": "Crew",
      "text": "The danger doesn't stop at the airlock. After a contact, a return to calm isn't enough to lift the quarantine.",
      "unlockRoom": "bridge",
      "sourceStatus": "source-character",
      "sources": [
        "S3"
      ],
      "productionNote": "The story's consequences kept in the file, without offering a universal cure."
    },
    {
      "id": "cast-baxter",
      "category": "Crew",
      "title": "Baxter",
      "summary": "Crew",
      "text": "In the depths, staying together gets hard as soon as the accesses close. Always keep a second way out in mind.",
      "unlockRoom": "bridge",
      "sourceStatus": "source-character",
      "sources": [
        "S3"
      ],
      "productionNote": "Group events to be developed into scenes; no invented canonical survival status."
    },
    {
      "id": "cast-lachance",
      "category": "Crew",
      "title": "Lachance",
      "summary": "Crew — piloting",
      "text": "The Samson remains a transport shuttle. Preparing its departure needs reliable power, not a line of fire.",
      "unlockRoom": "bridge",
      "sourceStatus": "source-character",
      "sources": [
        "S3"
      ],
      "productionNote": "The shuttle is a linked place, not a free combat vehicle."
    },
    {
      "id": "cast-welford",
      "category": "Crew",
      "title": "Welford",
      "summary": "Crew",
      "text": "Not all the service walkways are watched. A passage that's clear on the map may already be hiding something.",
      "unlockRoom": "bridge",
      "sourceStatus": "source-character",
      "sources": [
        "S3"
      ],
      "productionNote": "File present; individual choreography still to be produced."
    },
    {
      "id": "cast-powell",
      "category": "Crew",
      "title": "Powell",
      "summary": "Crew",
      "text": "When withdrawing, check the compartment behind you before sealing a door. The network's silence doesn't mean everyone got through.",
      "unlockRoom": "bridge",
      "sourceStatus": "source-character",
      "sources": [
        "S3"
      ],
      "productionNote": "File present; individual choreography still to be produced."
    },
    {
      "id": "cast-garcia",
      "category": "Crew",
      "title": "Garcia",
      "summary": "Crew",
      "text": "After the impact, the Marion is no longer the same ship. Every detour costs time and may lead to a cut-off access.",
      "unlockRoom": "bridge",
      "sourceStatus": "source-character",
      "sources": [
        "S3"
      ],
      "productionNote": "File present; individual choreography still to be produced."
    },
    {
      "id": "cast-jones",
      "category": "Crew",
      "title": "Jones",
      "summary": "Protected passenger",
      "text": "The transport crate stays in the Narcissus, away from the exposed sectors. Don't turn an evacuation into a new risk.",
      "unlockRoom": "narcissus",
      "sourceStatus": "source-character",
      "sources": [
        "S3"
      ],
      "productionNote": "Stays in the Narcissus; no enemies and no damage in its space."
    },
    {
      "id": "room-bridge",
      "category": "Places",
      "title": "Marion bridge",
      "summary": "A-01",
      "text": "The bridge centralises exchanges with the concession. The first problem isn't an alarm: it's the lack of an answer.",
      "unlockRoom": "bridge",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Large orbital bay, consoles facing the planet, raised command behind a usable walkway."
    },
    {
      "id": "room-comms",
      "category": "Places",
      "title": "Communications relay",
      "summary": "A-02",
      "text": "The local relay is the last usable link when the main chain falls silent. Check the line before calling again.",
      "unlockRoom": "comms",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Severed antenna visible through the bay. The racks line the wall; the central path stays clear."
    },
    {
      "id": "room-junction",
      "category": "Places",
      "title": "Crew walkway",
      "summary": "A-03",
      "text": "The crew's accesses meet here. Remember the directions to the infirmary, power distribution and the hangar.",
      "unlockRoom": "junction",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Three back accesses lead to different rooms. The pipes follow the bulkheads and don't cross the doors."
    },
    {
      "id": "room-engineering",
      "category": "Places",
      "title": "Power distribution",
      "summary": "B-01",
      "text": "The backup bus keeps the essential services running. The central controls and the local controls mustn't share the same failure.",
      "unlockRoom": "engineering",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Power bus on the left, exchangers on the right, valves under the pipes. Two passages go round the machines."
    },
    {
      "id": "room-airlock",
      "category": "Places",
      "title": "Containment airlock",
      "summary": "B-02",
      "text": "The airlock separates the inhabited part from the hangar damage. Closing it serves as much to contain a threat as to save the remaining air.",
      "unlockRoom": "airlock",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Two sealed doors frame a purge zone. A porthole lets you read the state of the next compartment."
    },
    {
      "id": "room-hangar",
      "category": "Places",
      "title": "Shuttle hangar",
      "summary": "C-01",
      "text": "The shuttles and access to the Narcissus go through this sector. You have to cross it again on the way back from LV-178: never consider it safe for good.",
      "unlockRoom": "hangar",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Volume with three usable strips. Hanging hoist, loading bays and shuttle in the background outside collision."
    },
    {
      "id": "room-breach",
      "category": "Places",
      "title": "Delilah breach",
      "summary": "C-02",
      "text": "The Delilah left a rupture in the ship. The priority is to contain the damage, not explore every piece of debris.",
      "unlockRoom": "breach",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Crumpled plating in the background, torn cable in the foreground, vanishing line behind the fire screens."
    },
    {
      "id": "room-workshop",
      "category": "Places",
      "title": "Ship's workshop",
      "summary": "B-03",
      "text": "The maintenance tools are the first resources available. Prepare the torch before you need it in a narrow passage.",
      "unlockRoom": "workshop",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Workbench and tools grouped; consumables stored on trays rather than left in the middle of the doors."
    },
    {
      "id": "room-medical",
      "category": "Places",
      "title": "Infirmary",
      "summary": "A-04",
      "text": "The devices must stay powered without accepting orders from the compromised network. The local backup and the remote control are two different things.",
      "unlockRoom": "medical",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Medical unit powered by a visible local bus; beds and curtains create hiding places without blocking the aisle."
    },
    {
      "id": "room-server",
      "category": "Places",
      "title": "Computer core",
      "summary": "B-04",
      "text": "The computer core links the Marion's systems. A purge without isolation leaves a way back for the programme you're trying to remove.",
      "unlockRoom": "server",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Two-height racks and ceiling cables. The mechanical isolator stays separate from the compromised terminal."
    },
    {
      "id": "room-dock",
      "category": "Places",
      "title": "Narcissus docking",
      "summary": "C-03",
      "text": "The docking links the Marion to the Narcissus. After the clamps are released, this route must no longer count as an emergency access.",
      "unlockRoom": "dock",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Boarding gangway, docking arms and umbilical connection converge on a single shuttle."
    },
    {
      "id": "room-narcissus",
      "category": "Places",
      "title": "Narcissus — cryostasis",
      "summary": "N-01",
      "text": "The shuttle keeps a protected space for Ripley and Jones. Its departure still needs a cell and the clamps released.",
      "unlockRoom": "narcissus",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Compact cockpit, cryostasis alcove and Jones's secure crate. No enemy enters this room."
    },
    {
      "id": "room-samson",
      "category": "Places",
      "title": "Samson — hold",
      "summary": "S-01",
      "text": "The Samson's hold is a closed space. A decoy and a well-chosen closure are better than a chase between the loads.",
      "unlockRoom": "samson",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Ramp on the left, fuel pallet and floor fastenings; cockpit linked by a real back door."
    },
    {
      "id": "room-cockpit",
      "category": "Places",
      "title": "Samson — cockpit",
      "summary": "S-02",
      "text": "The cockpit links the preparations aboard to the transfers to the concession. The return can't begin until the ground preparation is done.",
      "unlockRoom": "cockpit",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Two seats and flight panel; the view changes only when the transfer between orbit and ground is allowed."
    },
    {
      "id": "room-landing",
      "category": "Places",
      "title": "LV-178 — landing pad",
      "summary": "L-01",
      "text": "The landing pad remains the marker for the return. Dust dulls the distances; the concession post lets you find the entrance to the installations.",
      "unlockRoom": "landing",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Platform anchored in the sand, beacons lined along the edges, layered rock beyond the perimeter."
    },
    {
      "id": "room-control",
      "category": "Places",
      "title": "Concession post",
      "summary": "L-02",
      "text": "The concession controls serve the stores and the main shaft. It's the crossing point between the outside site and the depths.",
      "unlockRoom": "control",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Double-walled prefab room, shaft map and locker room near the airlock; power reserve under cover."
    },
    {
      "id": "room-stores",
      "category": "Places",
      "title": "Cell store",
      "summary": "L-03",
      "text": "The store holds the cell you're looking for. The secondary exit comes out on this side; keep the return cradle free.",
      "unlockRoom": "stores",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Cells on insulated cradles, control table at the back; no fuel in the lift passage."
    },
    {
      "id": "room-lift_top",
      "category": "Places",
      "title": "Main shaft — head",
      "summary": "L-04",
      "text": "The shaft head gives access to the lower network. Once the descent has begun, don't assume the same cage can bring you back up.",
      "unlockRoom": "lift_top",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Vertical cage and cable guides. The descent really changes room and level on the map."
    },
    {
      "id": "room-lift_bottom",
      "category": "Places",
      "title": "Main shaft — bottom",
      "summary": "M-01",
      "text": "The cage's state is checked here. If the main shaft is lost, the galleries become the only route to another way up.",
      "unlockRoom": "lift_bottom",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Wrecked cage at the bottom, clearance gallery in front; dust and beams reveal a non-playable depth."
    },
    {
      "id": "room-haul",
      "category": "Places",
      "title": "Haulage gallery",
      "summary": "M-02",
      "text": "The haulage gallery serves the working face, the pumping and the shelter. The industrial masses cut the lines of sight, but noise still carries.",
      "unlockRoom": "haul",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Continuous rails in the same strip, conveyor at the back, refuges in marked niches."
    },
    {
      "id": "room-pump",
      "category": "Places",
      "title": "Pumping station",
      "summary": "M-03",
      "text": "The pumping network serves the mine. Its valves are local controls; a remote instruction isn't enough to guarantee their state.",
      "unlockRoom": "pump",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Pumps on plinths, gutters and maintenance walkways; the purge closes an identified pipe."
    },
    {
      "id": "room-refuge",
      "category": "Places",
      "title": "Miners' shelter",
      "summary": "M-04",
      "text": "The shelter offers a respite and supplies left on site. Use this stop to prepare the next leg, not to forget what's following you.",
      "unlockRoom": "refuge",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Benches, lockers and emergency bottles. Optional quiet alcove, distinct from a mission exit."
    },
    {
      "id": "room-vein",
      "category": "Places",
      "title": "Trimonite face",
      "summary": "M-05",
      "text": "The trimonite face marks the limit of human work. The way that continues beyond wasn't fitted out like the previous galleries.",
      "unlockRoom": "vein",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Drill stopped at the working face; ore only in the rock or the skips, not as floating loot."
    },
    {
      "id": "room-fissure",
      "category": "Places",
      "title": "Access fault",
      "summary": "M-06",
      "text": "This opening links the mine to the buried structures. The passage is narrow: depth won't let you go round a contact.",
      "unlockRoom": "fissure",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "The human props stop before an alien hull. Low passage that forces you to cut the noise."
    },
    {
      "id": "room-vestibule",
      "category": "Places",
      "title": "Buried wreck — threshold",
      "summary": "D-01",
      "text": "The hull's shapes no longer match the language of the mining installations. What looks like a rib may outline a passage.",
      "unlockRoom": "vestibule",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Alien architecture with asymmetric ribs; no human console grows out of the hull."
    },
    {
      "id": "room-fossils",
      "category": "Places",
      "title": "Remains chamber",
      "summary": "D-02",
      "text": "Remains fill this chamber. Nothing here is enough to identify the wreck's builders with certainty.",
      "unlockRoom": "fossils",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Fossilised remains of unknown builders. The shape is an interpretation, not an official model."
    },
    {
      "id": "room-eggs",
      "category": "Places",
      "title": "Incubation chamber",
      "summary": "D-03",
      "text": "Keep your distance from the membranes. An opening leaves very little time to back off before the threat changes form.",
      "unlockRoom": "eggs",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Eggs placed in niches, resin on supports; a readable path goes round them without forcing an extermination."
    },
    {
      "id": "room-bypass",
      "category": "Places",
      "title": "Hull seam",
      "summary": "D-04",
      "text": "This hull seam gives access to another path. Going on means leaving the route the group came in by.",
      "unlockRoom": "bypass",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Narrow side path between two ribs, deep plane kept for silhouettes, no touchable enemies off-plane."
    },
    {
      "id": "room-lift_east",
      "category": "Places",
      "title": "Secondary shaft — cage",
      "summary": "M-07",
      "text": "The secondary cage joins the site's stores. It's another way up, not a shortcut to the damaged main shaft.",
      "unlockRoom": "lift_east",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Exit through a cage separate from the sabotaged shaft; rails, winch and cables are connected to the ceiling."
    },
    {
      "id": "room-hold",
      "category": "Places",
      "title": "Quarantine hold",
      "summary": "C-04",
      "text": "The quarantine is there to stop the last contact reaching the inhabited compartments. Check the closure before going to the infirmary.",
      "unlockRoom": "hold",
      "sourceStatus": "original-layout",
      "sources": [],
      "productionNote": "Firewalls and cargo compartment. The last danger doesn't reappear after it's contained."
    },
    {
      "id": "prop-terminal",
      "category": "Equipment",
      "title": "Fixed terminal",
      "summary": "Site equipment and markers",
      "text": "A lit screen doesn't vouch for the reliability of the order it shows. Read where the command comes from.",
      "unlockRoom": "bridge",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Read, cut or reroute; screen above the hand."
    },
    {
      "id": "prop-chair",
      "category": "Equipment",
      "title": "Seat",
      "summary": "Site equipment and markers",
      "text": "The seats stay near the workstations. Go round them rather than shutting yourself in between the furniture and a bulkhead.",
      "unlockRoom": "bridge",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Narrow footprint, visible way round."
    },
    {
      "id": "prop-console",
      "category": "Equipment",
      "title": "Desk",
      "summary": "Site equipment and markers",
      "text": "A desk controls a specific service. Check the local backup indicator before working the line.",
      "unlockRoom": "bridge",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Power indicator and keypad separate."
    },
    {
      "id": "prop-locker",
      "category": "Equipment",
      "title": "Locker",
      "summary": "Site equipment and markers",
      "text": "A locker's bulk can cut a line of sight. It doesn't make footsteps disappear.",
      "unlockRoom": "bridge",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Crouching close by, it masks the line of sight."
    },
    {
      "id": "prop-bench",
      "category": "Equipment",
      "title": "Bench",
      "summary": "Site equipment and markers",
      "text": "The benches clutter the edge of the rest areas. Don't choose a hiding place without looking at its exit.",
      "unlockRoom": "bridge",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Low hiding place, not invulnerable at full sprint."
    },
    {
      "id": "prop-rack",
      "category": "Equipment",
      "title": "Computer rack",
      "summary": "Site equipment and markers",
      "text": "The racks group the ship's links. Cutting a power supply and isolating a link don't give the same result.",
      "unlockRoom": "comms",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "High hiding place and local light source."
    },
    {
      "id": "prop-cable",
      "category": "Equipment",
      "title": "Cable bundle",
      "summary": "Site equipment and markers",
      "text": "A cable sometimes shows where power still flows. Don't pull on it without knowing what it feeds.",
      "unlockRoom": "comms",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Excluded from floor collisions."
    },
    {
      "id": "prop-pipe",
      "category": "Equipment",
      "title": "Pipe",
      "summary": "Site equipment and markers",
      "text": "Follow the pipes to understand a technical sector. A pipe elbow isn't reliable protection against a chase.",
      "unlockRoom": "junction",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "The upper section doesn't block the feet."
    },
    {
      "id": "prop-crate",
      "category": "Equipment",
      "title": "Cargo crate",
      "summary": "Site equipment and markers",
      "text": "The crates break the long lines of sight. Their protection ends as soon as the threat goes round them.",
      "unlockRoom": "junction",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Can be gone round in depth, opaque silhouette."
    },
    {
      "id": "prop-vent",
      "category": "Equipment",
      "title": "Ventilation vent",
      "summary": "Site equipment and markers",
      "text": "A grate doesn't let you see everything moving behind the wall. Don't rely only on the room's silence.",
      "unlockRoom": "junction",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Local background noise."
    },
    {
      "id": "prop-extinguisher",
      "category": "Equipment",
      "title": "Extinguisher",
      "summary": "Site equipment and markers",
      "text": "The ship's safety equipment is made for industrial accidents. Its presence doesn't turn the sector into a shelter.",
      "unlockRoom": "junction",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Vertical red silhouette and pictogram."
    },
    {
      "id": "prop-generator",
      "category": "Equipment",
      "title": "Generator",
      "summary": "Site equipment and markers",
      "text": "A backup supply is valuable above all for its independence. Avoid reconnecting it to the circuit already compromised.",
      "unlockRoom": "engineering",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Fixed mass and wires leading to the network."
    },
    {
      "id": "prop-valve",
      "category": "Equipment",
      "title": "Valve",
      "summary": "Site equipment and markers",
      "text": "A valve's position concerns the circuit attached to it. An improvised closure can remove your own way out.",
      "unlockRoom": "engineering",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Wheel and visual closure indicator."
    },
    {
      "id": "prop-toolcart",
      "category": "Equipment",
      "title": "Tool trolley",
      "summary": "Site equipment and markers",
      "text": "The trolleys group the tools. Leave their working side accessible and don't mistake them for an exit.",
      "unlockRoom": "comms",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Wheels, drawers and tray distinct."
    },
    {
      "id": "prop-pallet",
      "category": "Equipment",
      "title": "Pallet",
      "summary": "Site equipment and markers",
      "text": "A pallet marks a handling area. Keep a walking strip in front of the loads.",
      "unlockRoom": "hangar",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Low height; not an invisible wall."
    },
    {
      "id": "prop-forklift",
      "category": "Equipment",
      "title": "Forklift",
      "summary": "Site equipment and markers",
      "text": "A handling machine isn't a weapon. Its bulk is mostly useful to cut sight or to recognise a storage area.",
      "unlockRoom": "hangar",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Mast, low forks, wheels, driving station."
    },
    {
      "id": "prop-barrel",
      "category": "Equipment",
      "title": "Industrial drum",
      "summary": "Site equipment and markers",
      "text": "The drums mark industrial storage. Keep a passage between the loads and the exit.",
      "unlockRoom": "hangar",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "No systematic explosive barrel."
    },
    {
      "id": "prop-debris",
      "category": "Equipment",
      "title": "Structural debris",
      "summary": "Site equipment and markers",
      "text": "Damage changes the landmarks. A piece of hull isn't a door, even when daylight shows behind it.",
      "unlockRoom": "breach",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Sloping edges and a way round."
    },
    {
      "id": "prop-workbench",
      "category": "Equipment",
      "title": "Workbench",
      "summary": "Site equipment and markers",
      "text": "The workbench lets you prepare tools before leaving. A repair done here avoids handling things in contact with the threat.",
      "unlockRoom": "workshop",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Articulated lamp and worktop."
    },
    {
      "id": "prop-medpod",
      "category": "Equipment",
      "title": "Medical unit",
      "summary": "Site equipment and markers",
      "text": "The module depends on a power supply and a control. Keeping one doesn't mean accepting the other's orders.",
      "unlockRoom": "medical",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Transparent hood, separate arms and pipes."
    },
    {
      "id": "prop-bed",
      "category": "Equipment",
      "title": "Bunk",
      "summary": "Site equipment and markers",
      "text": "A medical bed offers a place to rest, not a quarantine. The room's accesses must be dealt with separately.",
      "unlockRoom": "medical",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Non-random bedding; passage kept."
    },
    {
      "id": "prop-cabinet",
      "category": "Equipment",
      "title": "Medical cabinet",
      "summary": "Site equipment and markers",
      "text": "A cabinet hides what's behind it. It can help break sight, but it can also hide an approach.",
      "unlockRoom": "medical",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Glass doors and internal compartments."
    },
    {
      "id": "prop-cryopod",
      "category": "Equipment",
      "title": "Stasis pod",
      "summary": "Site equipment and markers",
      "text": "Cryostasis requires a stable installation. The shuttle's preparation must be finished before departure.",
      "unlockRoom": "narcissus",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Sloping hood, lock and soft glow."
    },
    {
      "id": "prop-catbox",
      "category": "Equipment",
      "title": "Jones's secure crate",
      "summary": "Site equipment and markers",
      "text": "Jones's crate stays aboard the Narcissus. No objective asks you to take it into the mine.",
      "unlockRoom": "narcissus",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Jones stays out of combat; no sacrifice objective."
    },
    {
      "id": "prop-strap",
      "category": "Equipment",
      "title": "Tie-down",
      "summary": "Site equipment and markers",
      "text": "The straps hold the transport loads. In a damaged compartment, check what is actually still secured.",
      "unlockRoom": "samson",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Must follow the pallets and not cross the feet."
    },
    {
      "id": "prop-beacon",
      "category": "Equipment",
      "title": "Beacon",
      "summary": "Site equipment and markers",
      "text": "A local signal helps draw attention elsewhere. The respite is short; decide where you're going before you set it off.",
      "unlockRoom": "landing",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Fixed light, no forced flash."
    },
    {
      "id": "prop-cell",
      "category": "Equipment",
      "title": "Power cell",
      "summary": "Site equipment and markers",
      "text": "The cell must be carried to its cradle. Its weight stops you running while you carry it.",
      "unlockRoom": "stores",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Carried object fixed to the hands after collection."
    },
    {
      "id": "prop-winch",
      "category": "Equipment",
      "title": "Winch",
      "summary": "Site equipment and markers",
      "text": "The winch controls a load or a cage. Check the way back before depending on its single line.",
      "unlockRoom": "lift_top",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Cable linked to the cage and consistent axis."
    },
    {
      "id": "prop-beam",
      "category": "Equipment",
      "title": "Prop",
      "summary": "Site equipment and markers",
      "text": "The supports hold up the structure and cut up the passages. Look both ways before crossing a bay.",
      "unlockRoom": "lift_top",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Load-bearing structure up to the ceiling."
    },
    {
      "id": "prop-rail",
      "category": "Equipment",
      "title": "Mine rail",
      "summary": "Site equipment and markers",
      "text": "The track shows an old work route. Follow the side accesses too: the main passage may be sealed.",
      "unlockRoom": "lift_bottom",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Drawn on the floor, no collision wall."
    },
    {
      "id": "prop-minecart",
      "category": "Equipment",
      "title": "Mine skip",
      "summary": "Site equipment and markers",
      "text": "The carts follow the haulage tracks. The rails are a landmark, not a guarantee that an access is still open.",
      "unlockRoom": "haul",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Wheels, bin and ore visible."
    },
    {
      "id": "prop-ore",
      "category": "Equipment",
      "title": "Extracted trimonite",
      "summary": "Site equipment and markers",
      "text": "Trimonite is why the site is worked. Its presence says nothing about what was discovered under the concession.",
      "unlockRoom": "haul",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Dense mineral; no magic power."
    },
    {
      "id": "prop-pump",
      "category": "Equipment",
      "title": "Pump",
      "summary": "Site equipment and markers",
      "text": "A pump belongs to a network of pipes. The nearby valves help you understand what it serves.",
      "unlockRoom": "pump",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Two connected pipes and a gauge."
    },
    {
      "id": "prop-drill",
      "category": "Equipment",
      "title": "Drill",
      "summary": "Site equipment and markers",
      "text": "The drill belongs to the mine. Restoring its power doesn't make the depths less dangerous.",
      "unlockRoom": "vein",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Tracks, arm, cutting head and engine."
    },
    {
      "id": "prop-rock",
      "category": "Equipment",
      "title": "Rock block",
      "summary": "Site equipment and markers",
      "text": "The rock masses shorten the views. What they hide only becomes visible at the last moment.",
      "unlockRoom": "fissure",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Deterministic variants; no rock in the infirmary."
    },
    {
      "id": "prop-rib",
      "category": "Equipment",
      "title": "Hull rib",
      "summary": "Site equipment and markers",
      "text": "These ribs belong to the buried hull. Don't automatically give them the function of a human structure.",
      "unlockRoom": "vestibule",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Load-bearing curve, not recoloured human furniture."
    },
    {
      "id": "prop-resin",
      "category": "Equipment",
      "title": "Resin",
      "summary": "Site equipment and markers",
      "text": "The resin blurs outlines and reduces landmarks. Keep in mind the opening you came in by.",
      "unlockRoom": "vestibule",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Organic swirls with anchoring."
    },
    {
      "id": "prop-fossil",
      "category": "Equipment",
      "title": "Non-human remains",
      "summary": "Site equipment and markers",
      "text": "The remains don't name their builders. Log what's visible without filling the gaps with certainty.",
      "unlockRoom": "vestibule",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Visual interpretation; species not identified."
    },
    {
      "id": "prop-egg",
      "category": "Equipment",
      "title": "Egg",
      "summary": "Site equipment and markers",
      "text": "A membrane that moves is a warning. Back off without waiting to see what comes out.",
      "unlockRoom": "eggs",
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Activated only by proximity, telegraphed."
    },
    {
      "id": "sys-survival",
      "category": "Survival",
      "title": "Staying alive",
      "summary": "Walking makes less noise than running. Crouching shrinks the enemy's field of view. A hiding place really cuts the line of sight.",
      "text": "Walk when you can. Running draws attention; crouching helps you stay quiet. Breaking sight lets you leave the last position where you were spotted.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "The predator sees on its plane, hears in its room and searches the last known position. It doesn't read the player's objectives."
    },
    {
      "id": "sys-torch",
      "category": "Survival",
      "title": "The torch",
      "summary": "A short flame forces the adult back. Fuel doesn't come back at every door.",
      "text": "The torch pushes back at short range. Flames don't replace a way out, and the tank doesn't refill itself.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Range 250 units, depth test 65, push back 2.4 s, cost 9 units. No firing through a solid object."
    },
    {
      "id": "sys-decoy",
      "category": "Survival",
      "title": "The decoy",
      "summary": "Noise draws a nearby presence. The decoy doesn't put the eggs to sleep.",
      "text": "Throw the decoy before moving. Use the noise to change course; the effect doesn't last.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Duration 5 s; position on the ground in front of the player; persistent quantity."
    },
    {
      "id": "sys-repair",
      "category": "Survival",
      "title": "Repairing under pressure",
      "summary": "Stay at the panel during the handling. Moving or being attacked interrupts the work.",
      "text": "Stay near the control for the time of the intervention. Moving or being touched interrupts the handling.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Durations 0.65 to 1.25 s; state reversible until confirmation; ordered progress."
    },
    {
      "id": "sys-circuit",
      "category": "Survival",
      "title": "Separate networks",
      "summary": "The local choice must preserve the vital backup. A wrong connection makes noise and confirms nothing.",
      "text": "Keep the local backup separate from the compromised network. A mistake makes noise, but you can resume the handling.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Three contextual choices, confirmation by identifier and not visual index; dialogue paused for accessible reading."
    },
    {
      "id": "sys-depth",
      "category": "Survival",
      "title": "Corridors and bays",
      "summary": "The large spaces can also be crossed front to back. The narrow passages go back to a side view.",
      "text": "In a bay, move forward or back to go round a mass. In a narrow passage, you'll mainly have to choose between going on and turning back.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Ground y coordinate 0–180, profile locked at 88. Depth sorting on the feet for all masses."
    },
    {
      "id": "sys-doors",
      "category": "Survival",
      "title": "One door, one place",
      "summary": "Each door names its destination. Lifts change the level; the Samson links the ground and orbit.",
      "text": "Each door leads to another room. The passage you took on the way out remains your landmark on the way back, unless an incident seals it.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Graph with explicit links, reciprocal arrival points, no chapter teleporting."
    },
    {
      "id": "sys-carry",
      "category": "Survival",
      "title": "The cell",
      "summary": "Carrying the cell slows movement and rules out sprinting. The load is visible.",
      "text": "The cell slows whoever carries it. Reach its cradle before moving fast again.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Identity kept between doors; installation requires taking it first."
    },
    {
      "id": "sys-journal",
      "category": "Survival",
      "title": "The logbook",
      "summary": "The logbook keeps the places visited and the order of operations. It can be read while stopped.",
      "text": "The logbook gathers what has been discovered. The map and the notes let you prepare what comes next without the threat advancing while you read.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Real pause; no threat progress while reading."
    },
    {
      "id": "sys-checkpoint",
      "category": "Survival",
      "title": "Recovery point",
      "summary": "Progress is kept after an action or a door. Losing consciousness lets you resume.",
      "text": "The logbook keeps finished interventions and passages crossed. You can also export a copy from the settings.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Dedicated save, versioned, size limited, bounded numbers, writing under try/catch."
    },
    {
      "id": "sys-noise",
      "category": "Survival",
      "title": "Useful sounds",
      "summary": "Watch the pipe, the switch and the creature's feet. Sound helps, but nothing depends on it alone.",
      "text": "Sound signals are optional. The ship's indications also flag a nearby presence when the sound is off.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Optional original synthesised audio; presence indicators and equivalent messages."
    },
    {
      "id": "sys-camera",
      "category": "Survival",
      "title": "Reading the room",
      "summary": "The camera follows without turning the sky. Foreground objects fade near the character.",
      "text": "First find the exit and the masses that cut sight. A large room is only useful if you know how to cross it.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "No HUD on the canvas; horizontal framing bounded to the sector; deterministic layers."
    },
    {
      "id": "sys-eggs",
      "category": "Survival",
      "title": "Incubation niches",
      "summary": "Going round an egg avoids a bad encounter. Approaching a niche triggers a warning before hatching.",
      "text": "An egg already open doesn't close again when you leave the room. Keep track of the niches whose membrane has given way.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Proximity and delay, one birth per egg, state recorded between visits."
    },
    {
      "id": "sys-ash",
      "category": "Survival",
      "title": "The compromised network",
      "summary": "A confirmation shown on screen isn't proof of closure. Look for the physical lock.",
      "text": "Ash acts through the systems. Isolating a control is sometimes more useful than powering it back up at once.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "Announced failures and circuit choices; no all-powerful control of the character."
    },
    {
      "id": "sys-map",
      "category": "Survival",
      "title": "The site map",
      "summary": "The map tells apart discovered rooms, closed doors and level changes.",
      "text": "The map shows the first passage towards the objective. It doesn't let you cross a still-dangerous sector remotely.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "The next target and the first passage to take are computed in the active graph."
    },
    {
      "id": "sys-ending",
      "category": "Survival",
      "title": "Out of the shadows",
      "summary": "The last transmission ends this chronicle, without inventing a rescue answer.",
      "text": "Hoop's last call gets no answer in this chronicle. Don't mistake a successful transmission for confirmation of a rescue.",
      "unlockRoom": null,
      "sourceStatus": "game-design",
      "sources": [],
      "productionNote": "The literary ending is separate from Tantalus Frontier's future original variants."
    },
    {
      "id": "room-rec",
      "category": "Places",
      "title": "BeeBee’s — rest mess",
      "summary": "The counter, the tables and the serving hatch leave a central aisle. Two accesses join the walkway and the workshop.",
      "text": "The two exits meet on the map. The furniture leaves the walkway clear.",
      "unlockRoom": "rec",
      "sourceStatus": "original-layout"
    },
    {
      "id": "room-maintenance",
      "category": "Places",
      "title": "Auxiliary gallery",
      "summary": "A technical path links the machinery to the server bay. The manifold has a local valve and a timed leak.",
      "text": "The two exits meet on the map. The furniture leaves the walkway clear.",
      "unlockRoom": "maintenance",
      "sourceStatus": "original-layout"
    },
    {
      "id": "room-drain",
      "category": "Places",
      "title": "Settling channel",
      "summary": "A wet bypass links haulage to pumping. The front passage goes round the pressurised pipes.",
      "text": "The two exits meet on the map. The furniture leaves the walkway clear.",
      "unlockRoom": "drain",
      "sourceStatus": "original-layout"
    },
    {
      "id": "room-alcove",
      "category": "Places",
      "title": "Remains alcove",
      "summary": "A recess behind the rib structures. An opening joins the bypass; no human installation in the wall.",
      "text": "The two exits meet on the map. The furniture leaves the walkway clear.",
      "unlockRoom": "alcove",
      "sourceStatus": "original-layout"
    },
    {
      "id": "marion-note-01",
      "category": "Traces",
      "title": "One chair too many",
      "summary": "Baxter left a cup behind the counter. The bottom has dried. Someone will have to remind him to sleep before his next watch.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-01",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-02",
      "category": "Traces",
      "title": "The same song",
      "summary": "The player always skips at the same place. No one fixes it: for once, something aboard warns us before it repeats itself.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-02",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-03",
      "category": "Traces",
      "title": "Watch list",
      "summary": "Mining relay: no answer. Request for a check sent. Don't erase the last hour of reception.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-03",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-04",
      "category": "Traces",
      "title": "Power coming back",
      "summary": "A line cut at the desk can stay powered by the backup. Isolate here before touching the switch.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-04",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-05",
      "category": "Traces",
      "title": "A duplicate order",
      "summary": "The same restart request came back with two identifiers. The manifold only has one valve.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-05",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-06",
      "category": "Traces",
      "title": "The patient comes first",
      "summary": "The remote desk doesn't get to decide who goes into the unit. Keep local control as long as the network is uncertain.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-06",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-07",
      "category": "Traces",
      "title": "Work tools",
      "summary": "This equipment was never meant to hold a line of defence. The tanks are small. So are the refills.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-07",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-08",
      "category": "Traces",
      "title": "Before departure",
      "summary": "Remove the network assistance. Check the clamps. Wait for the signal from the hold. The pilot wants to hear voices, not indicator lights.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-08",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-09",
      "category": "Traces",
      "title": "Dust on the beacons",
      "summary": "The eastern beacon disappears when the wind turns. Keep the building at your back until the first shelter.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-09",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-10",
      "category": "Traces",
      "title": "The second path",
      "summary": "The manifold is noisy but its bypass joins the haulage line. If the pump fails, don't go back under the pipe.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-10",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-11",
      "category": "Traces",
      "title": "High level",
      "summary": "The marks on the wall are above our knees. That isn't today's runoff.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-11",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-12",
      "category": "Traces",
      "title": "There's still a reserve",
      "summary": "The field locker holds what's left from the last shift. Only take what you can carry.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-12",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-13",
      "category": "Traces",
      "title": "A noise with no machine",
      "summary": "The drill was stopped. I still felt the vibrations in my soles.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-13",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-14",
      "category": "Traces",
      "title": "These aren't our bones",
      "summary": "The proportions match nothing in the ship's records. Don't give a name to what we haven't understood.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-14",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-15",
      "category": "Traces",
      "title": "A passage without tools",
      "summary": "The wall curves towards a second opening. No lock, no control: just a breach wide enough to get through.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-15",
      "sourceStatus": "original-writing"
    },
    {
      "id": "marion-note-16",
      "category": "Traces",
      "title": "Near the crate",
      "summary": "Jones is here. The compartment is calm. Close behind you, gently.",
      "text": "Transcription kept in the personal logbook.",
      "unlockRecord": "marion-note-16",
      "sourceStatus": "original-writing"
    },
    {
      "id": "cast-jordan",
      "category": "Crew",
      "title": "Lucy Jordan",
      "summary": "Marion command",
      "text": "The local relay and the watch teams go through the bridge.",
      "unlockRoom": "bridge",
      "sourceStatus": "source-character"
    },
    {
      "id": "survival-hide-junction",
      "category": "Survival",
      "title": "Duct recess",
      "summary": "A hiding place spotted in Crew walkway.",
      "text": "Stay near the recess, hold E, then wait. Moving brings you back out. You can't get in while a creature is watching. The spot isn't permanent invulnerability.",
      "unlockRoom": "junction"
    },
    {
      "id": "survival-hide-engineering",
      "category": "Survival",
      "title": "Maintenance bay",
      "summary": "A hiding place spotted in Power distribution.",
      "text": "Stay near the recess, hold E, then wait. Moving brings you back out. You can't get in while a creature is watching. The spot isn't permanent invulnerability.",
      "unlockRoom": "engineering"
    },
    {
      "id": "survival-hide-samson",
      "category": "Survival",
      "title": "Recess between the cradles",
      "summary": "A hiding place spotted in Samson — hold.",
      "text": "Stay near the recess, hold E, then wait. Moving brings you back out. You can't get in while a creature is watching. The spot isn't permanent invulnerability.",
      "unlockRoom": "samson"
    },
    {
      "id": "survival-hide-haul",
      "category": "Survival",
      "title": "Signal shelter",
      "summary": "A hiding place spotted in Haulage gallery.",
      "text": "Stay near the recess, hold E, then wait. Moving brings you back out. You can't get in while a creature is watching. The spot isn't permanent invulnerability.",
      "unlockRoom": "haul"
    },
    {
      "id": "survival-hide-pump",
      "category": "Survival",
      "title": "Manifold niche",
      "summary": "A hiding place spotted in Pumping station.",
      "text": "Stay near the recess, hold E, then wait. Moving brings you back out. You can't get in while a creature is watching. The spot isn't permanent invulnerability.",
      "unlockRoom": "pump"
    },
    {
      "id": "survival-hide-vein",
      "category": "Survival",
      "title": "Conveyor bay",
      "summary": "A hiding place spotted in Trimonite face.",
      "text": "Stay near the recess, hold E, then wait. Moving brings you back out. You can't get in while a creature is watching. The spot isn't permanent invulnerability.",
      "unlockRoom": "vein"
    },
    {
      "id": "survival-hide-vestibule",
      "category": "Survival",
      "title": "Rib recess",
      "summary": "A hiding place spotted in Buried wreck — threshold.",
      "text": "Stay near the recess, hold E, then wait. Moving brings you back out. You can't get in while a creature is watching. The spot isn't permanent invulnerability.",
      "unlockRoom": "vestibule"
    },
    {
      "id": "survival-hide-fossils",
      "category": "Survival",
      "title": "Hollow behind the remains",
      "summary": "A hiding place spotted in Remains chamber.",
      "text": "Stay near the recess, hold E, then wait. Moving brings you back out. You can't get in while a creature is watching. The spot isn't permanent invulnerability.",
      "unlockRoom": "fossils"
    },
    {
      "id": "survival-hide-hold",
      "category": "Survival",
      "title": "Quarantine alcove",
      "summary": "A hiding place spotted in Quarantine hold.",
      "text": "Stay near the recess, hold E, then wait. Moving brings you back out. You can't get in while a creature is watching. The spot isn't permanent invulnerability.",
      "unlockRoom": "hold"
    },
    {
      "id": "survival-companion-orders",
      "category": "Survival",
      "title": "No one behind the door",
      "summary": "G switches between following and waiting.",
      "text": "The companion reaches the threshold before crossing. Beyond 240 units, the passage is delayed. They aren't teleported from another room. After a wait order, go back to their room to call them."
    },
    {
      "id": "survival-local-light",
      "category": "Survival",
      "title": "Light exposes you",
      "summary": "Posture, the lamp, local lighting and noise affect detection.",
      "text": "A light source doesn't light a whole room evenly. Switch off your lamp, crouch and put a mass between you and the creature. The presence indication doesn't give its exact position."
    },
    {
      "id": "survival-attack-windup",
      "category": "Survival",
      "title": "The short recoil",
      "summary": "An attack is announced before contact.",
      "text": "The creature braces before striking. Get out of reach during this short delay. A flame or an obstacle cuts the attack off; dodging doesn't guarantee the next escape."
    },
    {
      "id": "survival-chart",
      "category": "Survival",
      "title": "An incomplete map",
      "summary": "The map writes itself as you move.",
      "text": "Only rooms you've visited are named. An observed access can flag an unknown area, but reveals neither its contents nor its exits. Unobserved detours aren't drawn."
    },
    {
      "id": "system-light-junction",
      "category": "Survival",
      "title": "Walkway lighting",
      "summary": "Isolate the walkway's light strips; the emergency markers stay powered.",
      "text": "Hold E in front of the box to isolate or restore the strips. The emergency markers stay visible. Your lamp stays independent. This switch completes no objective."
    },
    {
      "id": "system-light-engineering",
      "category": "Survival",
      "title": "Auxiliary light strips",
      "summary": "Lighting control separate from the objectives' distribution.",
      "text": "Hold E in front of the box to isolate or restore the strips. The emergency markers stay visible. Your lamp stays independent. This switch completes no objective."
    },
    {
      "id": "system-light-workshop",
      "category": "Survival",
      "title": "Workshop lighting",
      "summary": "Lets you control the strips locally without interrupting the torch.",
      "text": "Hold E in front of the box to isolate or restore the strips. The emergency markers stay visible. Your lamp stays independent. This switch completes no objective."
    },
    {
      "id": "system-light-haul",
      "category": "Survival",
      "title": "Haulage light strips",
      "summary": "Keep the signage and cut only the gallery's strips.",
      "text": "Hold E in front of the box to isolate or restore the strips. The emergency markers stay visible. Your lamp stays independent. This switch completes no objective."
    },
    {
      "id": "system-light-pump",
      "category": "Survival",
      "title": "Pumping lighting",
      "summary": "Control outside the pressure zone; independent of the valves.",
      "text": "Hold E in front of the box to isolate or restore the strips. The emergency markers stay visible. Your lamp stays independent. This switch completes no objective."
    },
    {
      "id": "system-light-hold",
      "category": "Survival",
      "title": "Hold light strips",
      "summary": "Lighting circuit independent of the containment closure.",
      "text": "Hold E in front of the box to isolate or restore the strips. The emergency markers stay visible. Your lamp stays independent. This switch completes no objective."
    },
    {
      "id": "system-noise-workshop",
      "category": "Survival",
      "title": "Test compressor",
      "summary": "Restart a compressor fixed to the workbench to cover your movement.",
      "text": "Hold E to start a ten-second cycle. The machine draws an adult that can't see you; it doesn't mask a direct contact at very short range. Eighteen seconds of cooldown follow the cycle. No portable decoy is used."
    },
    {
      "id": "system-noise-haul",
      "category": "Survival",
      "title": "Hopper vibrator",
      "summary": "Starts a sound test at the hopper, without changing the objectives.",
      "text": "Hold E to start a ten-second cycle. The machine draws an adult that can't see you; it doesn't mask a direct contact at very short range. Eighteen seconds of cooldown follow the cycle. No portable decoy is used."
    },
    {
      "id": "system-noise-pump",
      "category": "Survival",
      "title": "Rinse cycle",
      "summary": "A bypass pump can draw an adult out of its line of sight.",
      "text": "Hold E to start a ten-second cycle. The machine draws an adult that can't see you; it doesn't mask a direct contact at very short range. Eighteen seconds of cooldown follow the cycle. No portable decoy is used."
    },
    {
      "id": "system-noise-drain",
      "category": "Survival",
      "title": "Settling blower",
      "summary": "Run the blower for ten seconds, then wait for it to cool down.",
      "text": "Hold E to start a ten-second cycle. The machine draws an adult that can't see you; it doesn't mask a direct contact at very short range. Eighteen seconds of cooldown follow the cycle. No portable decoy is used."
    },
    {
      "id": "survival-trail",
      "category": "Survival",
      "title": "The door behind you",
      "summary": "An exit that's been spotted can be followed.",
      "text": "An alerted adult can walk to an opening and go through it. It doesn't learn your position after you've left. Reaching one more room or hiding can make it lose your trail. Lifts, shuttles and respite spaces aren't crossed by this pursuit."
    },
    {
      "id": "survival-bulkhead",
      "category": "Survival",
      "title": "Holding a bulkhead",
      "summary": "Hold B in front of an equipped threshold.",
      "text": "The mechanical lock holds fourteen seconds without pressure. An adult that reaches the bulkhead can force it in five and a half seconds; the mechanism then stays damaged for thirty-five seconds. B lets you reopen and E offers an emergency release. Wait for your companion to get through before closing."
    },
    {
      "id": "survival-services",
      "category": "Survival",
      "title": "Reading the local services",
      "summary": "K opens a readout, with no remote control.",
      "text": "The board lists only the room's controls and the bulkheads observed. Lights and machines are operated on the spot. Timers stop while menus are being read."
    },
    {
      "id": "survival-persist-hunt",
      "category": "Survival",
      "title": "Resuming under pressure",
      "summary": "The logbook keeps the remaining timers.",
      "text": "Importing keeps the locks, the controls and an adult's crossing in progress. It doesn't create a second specimen. Old saves without this data are still accepted."
    },
    {
      "id": "oth-v05-01",
      "category": "Survival",
      "title": "Listening without radar",
      "summary": "Hold V: the character stops to tell the noises apart.",
      "text": "The simulation goes on. The indications give an approximate direction, not a position or a number of creatures. Release V before walking or acting."
    },
    {
      "id": "oth-v05-02",
      "category": "Survival",
      "title": "A threshold carries noise",
      "summary": "A machine or a decoy can draw a presence from the next room.",
      "text": "Only the thirteen authorised hunting passages carry this search. An adult already spawned can reach the threshold; no extra enemy is created by sound."
    },
    {
      "id": "oth-v05-03",
      "category": "Survival",
      "title": "A single room of range",
      "summary": "Noise doesn't give a path to your new position.",
      "text": "The search remembers where the noise was when it was heard. It doesn't pass the signal on to a second room. A closed bulkhead stops this sound search from starting."
    },
    {
      "id": "oth-v05-04",
      "category": "Survival",
      "title": "Noise covers noise",
      "summary": "A running engine can mask footsteps while you listen.",
      "text": "The dominant hum stops you telling weaker contacts apart within its range. Switching off the lamp doesn't stop a machine; wait for the end of the cycle."
    },
    {
      "id": "oth-v05-05",
      "category": "Survival",
      "title": "Don't repeat the same trap",
      "summary": "An adult temporarily remembers where the false signals it inspected were.",
      "text": "After two completed inspections in the same strip of floor, a new decoy at that spot is ignored. Move the diversion. This memory fades after eighty seconds of simulation."
    },
    {
      "id": "oth-v05-06",
      "category": "Survival",
      "title": "A decoy doesn't make you invisible",
      "summary": "A target seen directly takes priority over a false signal.",
      "text": "Break line of sight first, then use the diversion. The flame can still interrupt an attack; the decoy memory doesn't reduce that effect."
    },
    {
      "id": "oth-v05-07",
      "category": "Survival",
      "title": "One throw, one charge",
      "summary": "Holding R no longer empties your reserve automatically.",
      "text": "Release and press again for a second throw. The small unit stops in front of a solid obstacle; it can no longer land through furniture."
    },
    {
      "id": "oth-v05-08",
      "category": "Survival",
      "title": "The signal stays put",
      "summary": "A decoy keeps its cycle after you leave the room.",
      "text": "The five seconds go on off-screen. Its position stays where it was thrown. The noise can start a search next door, but doesn't follow you through."
    },
    {
      "id": "oth-v05-09",
      "category": "Traces",
      "title": "Spent units",
      "summary": "A finished decoy leaves its unit on the ground.",
      "text": "The unit is a persistent visual marker, not new ammunition to collect. At most twelve traces are kept in each room, the oldest being removed."
    },
    {
      "id": "oth-v05-10",
      "category": "Traces",
      "title": "Heat marks",
      "summary": "The torch leaves a dark mark on the nearby floor.",
      "text": "These marks change the scenery, not the collisions and not the damage. They're neither a pool of fire nor a fuel reserve."
    },
    {
      "id": "oth-v05-11",
      "category": "Traces",
      "title": "Claw marks on the lock",
      "summary": "A bulkhead breach marks both faces of the passage.",
      "text": "The marks remain after resetting. The door keeps its lock's mechanical timings; the mark alone doesn't seal it."
    },
    {
      "id": "oth-v05-12",
      "category": "Survival",
      "title": "A whispered warning",
      "summary": "A nearby companion notices a threat in their line of sight.",
      "text": "Their warning is local and timed, not knowledge of every room. When stopped or crouching, they take a cautious stance; when you move away, they keep following."
    },
    {
      "id": "oth-v05-13",
      "category": "Survival",
      "title": "Waiting stays an order",
      "summary": "A companion left in place doesn't go off alone towards a noise.",
      "text": "They can duck when facing a visible threat, without leaving their post. Go back to their room to change the order. The story's outcomes aren't changed."
    },
    {
      "id": "oth-v05-14",
      "category": "Survival",
      "title": "Acoustic log",
      "summary": "The logbook can record the sounds you made yourself.",
      "text": "The record shows the known room and the type of noise. It doesn't confirm that a creature heard it. Field traces are recorded separately from the objectives."
    },
    {
      "id": "oth-v05-15",
      "category": "Survival",
      "title": "Accessible listening",
      "summary": "The visual indications stay when the sound is off.",
      "text": "The V button of the touch controls uses the same action as the keyboard. The reading panels stop simulated sounds, searches and cycles."
    },
    {
      "id": "oth-v05-16",
      "category": "Survival",
      "title": "Your gaze doesn't go through walls",
      "summary": "Companions only announce threats they can see.",
      "text": "Solid obstacles cut their line of sight. Listening, on the other hand, can pick up a muffled movement at a nearby threshold without naming it."
    },
    {
      "id": "oth-v06-01",
      "title": "The Marion's parts",
      "category": "Equipment",
      "summary": "Eight maintenance lockers are scattered through the human installations.",
      "text": "Each locker gives three parts, once only. The components are separate from fuel and decoys. No main objective needs this reserve.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "oth-v06-02",
      "title": "A detour, not an obligation",
      "category": "Survival",
      "summary": "The three new links are optional.",
      "text": "The main path stays usable with no parts or repairs. These works don't bypass the damaged shaft or the shuttle windows.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "oth-v06-03",
      "title": "Putting a door back in service",
      "category": "Equipment",
      "summary": "Remove, replace, test: three separate steps.",
      "text": "Hold E at the threshold. Release between two steps. The second uses up three parts only when it finishes; an interruption before then costs nothing.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "oth-v06-04",
      "title": "Work shared between two faces",
      "category": "Equipment",
      "summary": "The same mechanism serves both sides of a link.",
      "text": "A confirmed step is kept. Resuming from the other side continues the same job, with no second payment and no separate door.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "oth-v06-05",
      "title": "The tool's noise",
      "category": "Survival",
      "summary": "Repairing doesn't pause the room.",
      "text": "Moving, a flame, a blow taken or an interruption breaks the step in progress. Finished steps are kept; a machine noise is made during the work.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "oth-v06-06",
      "title": "Reassembling rather than crafting remotely",
      "category": "Equipment",
      "summary": "The Marion's workbench and the concession's reuse the parts.",
      "text": "Approaching the workbench then E gives access to the three recipes. The bag opened elsewhere isn't a crafting station. The panel pauses the world during the choice.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "oth-v06-07",
      "title": "Keeping components for the return",
      "category": "Survival",
      "summary": "Nine parts are enough for the three doors; twenty-four can be collected in all.",
      "text": "The recipes share this finite reserve. There's no endless recycling. Spending all your parts closes some maintenance options, never the main progression.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "oth-v06-08",
      "title": "No loss at the cap",
      "category": "Equipment",
      "summary": "A recipe is refused when its result would exceed the capacity.",
      "text": "Empty a slot first or use a consumable. The refusal uses no parts. Kits, decoys and fuel keep their earlier limits.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "oth-v06-09",
      "title": "Sanitary walkway",
      "category": "Places",
      "summary": "A human passage links BeeBee’s to the infirmary.",
      "text": "Original layout for this adaptation. The threshold is only usable after a full repair, whichever face is chosen.",
      "sourceStatus": "original-gameplay",
      "unlockRoom": "rec"
    },
    {
      "id": "oth-v06-10",
      "title": "Handling link",
      "category": "Places",
      "summary": "The trolley route links the workshop to the hangar.",
      "text": "Availability follows the opening chapter. It frees neither the Narcissus nor the boarding steps.",
      "sourceStatus": "original-gameplay",
      "unlockRoom": "workshop"
    },
    {
      "id": "oth-v06-11",
      "title": "Settling crossing",
      "category": "Places",
      "summary": "An extra link joins the trimonite face.",
      "text": "An adult can search there or follow a passage once the door is back in service. A closed crossing gives out no magic information.",
      "sourceStatus": "original-gameplay",
      "unlockRoom": "drain"
    },
    {
      "id": "oth-v06-12",
      "title": "The proximity readout",
      "category": "Survival",
      "summary": "The local map places your feet, the furniture and the accesses already observed.",
      "text": "It places no enemies. Controls and lockers appear after close observation; an unknown destination isn't named before it's visited.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "v07-note-1",
      "category": "Traces",
      "title": "Level mark",
      "summary": "Note found in the exchanger loop.",
      "text": "The highest mark dates from before the conveyor stopped. No one wanted to log the first overflow. I left the red handwheel half closed; the two pipes mustn't run together any more.",
      "unlockRecord": "v07-note-1"
    },
    {
      "id": "v07-note-2",
      "category": "Traces",
      "title": "Erased instruction",
      "summary": "Note found in the exchanger loop.",
      "text": "The unit is only for emptying the gutters. Once started, it stops at the low level. The service passage indicator shares its contact: it can't be opened while the threshold is under water.",
      "unlockRecord": "v07-note-2"
    },
    {
      "id": "v07-note-3",
      "category": "Traces",
      "title": "Local memory",
      "summary": "Note found in the exchanger loop.",
      "text": "Every morning I'm asked for a clean readout. The concession runs on equipment that forgets the time as soon as a line drops. So I keep the witness unit off the network.",
      "unlockRecord": "v07-note-3"
    },
    {
      "id": "v07-note-4",
      "category": "Traces",
      "title": "Sample inventory",
      "summary": "Note found in the exchanger loop.",
      "text": "The cylinders hold rock, not answers. The team took another device down to the working face. I keep its last readout in the cabinet, away from the water.",
      "unlockRecord": "v07-note-4"
    },
    {
      "id": "v07-pump-record",
      "category": "Traces",
      "title": "The record of the lost hours",
      "summary": "Local copy of the concession's recorder.",
      "text": "Two successive outages put the pumps and the conveyor out of sync. The unit records neither voice nor image: only a stop, a restart that's too short, then the level contact. Hoop notes on the copy: “At least this time we'll know why it stopped.”",
      "unlockRecord": "v07-pump-record"
    },
    {
      "id": "v07-place-return_gallery",
      "category": "Places",
      "title": "Return gallery",
      "summary": "A broken pipe fills the return gutter. The rear walkway stays usable; in the foreground, footsteps stir water laden with dust.",
      "text": "Original optional detour. The routes and equipment belong to this adaptation, not official plans from the novel.",
      "unlockRoom": "return_gallery"
    },
    {
      "id": "v07-place-exchanger",
      "category": "Places",
      "title": "Exchanger room",
      "summary": "Two exchangers take the storage strips. The controls stay on the walkway; the flooded gutter runs down in the foreground. The pumping indicator measures the real cycle.",
      "text": "Original optional detour. The routes and equipment belong to this adaptation, not official plans from the novel.",
      "unlockRoom": "exchanger"
    },
    {
      "id": "v07-place-survey",
      "category": "Places",
      "title": "Survey post",
      "summary": "A narrow post isolated from the pumps' noise: level screens, cable run and recording console. The reader receives a recovered unit, not a remote download.",
      "text": "Original optional detour. The routes and equipment belong to this adaptation, not official plans from the novel.",
      "unlockRoom": "survey"
    },
    {
      "id": "v07-place-specimen_store",
      "category": "Places",
      "title": "Sample store",
      "summary": "Mineral cores under glass and a cabinet of recorders. No alien egg is displayed. The isolated cabinet stays locked until a dry level returns.",
      "text": "Original optional detour. The routes and equipment belong to this adaptation, not official plans from the novel.",
      "unlockRoom": "specimen_store"
    },
    {
      "id": "v07-rule-0",
      "category": "Survival",
      "title": "Working without stopping the world",
      "summary": "Holding E near the controls doesn't pause the threats. Moving, a blow, a flame or listening interrupts the unfinished step. Finished steps are kept.",
      "text": "Original game rule introduced in V0.7."
    },
    {
      "id": "v07-rule-1",
      "category": "Survival",
      "title": "Level cycle",
      "summary": "Eighteen seconds of simulation after starting. Both gutters drain together; reading also pauses the cycle. Leaving the room doesn't reset it.",
      "text": "Original game rule introduced in V0.7."
    },
    {
      "id": "v07-rule-2",
      "category": "Survival",
      "title": "Taking the dry strip",
      "summary": "The flooded front strip slows you down and makes footsteps loud. The back strip stays dry. The water does no drowning damage and creates no creature.",
      "text": "Original game rule introduced in V0.7."
    },
    {
      "id": "v07-rule-3",
      "category": "Survival",
      "title": "Strapped unit",
      "summary": "The recovered unit is carried on your back. It slows your pace and rules out sprinting until the reader. A local stand lets you put it down and come back for it.",
      "text": "Original game rule introduced in V0.7."
    },
    {
      "id": "v07-rule-4",
      "category": "Survival",
      "title": "Optional readout",
      "summary": "The pumping opens a service link. The unit's copy adds a document, not a required object nor a new ending to the main story.",
      "text": "Original game rule introduced in V0.7."
    },
    {
      "id": "v07-rule-5",
      "category": "Survival",
      "title": "Companion on the walkway",
      "summary": "A companion crosses the new links according to their previous order. The survey post offers a tactical pause but not a new narrative outcome.",
      "text": "Original game rule introduced in V0.7."
    },
    {
      "id": "v07-rule-6",
      "category": "Survival",
      "title": "Gutter mapping",
      "summary": "The current room's map shows the wet area and its level. It doesn't reveal adults out of sight or rooms not visited.",
      "text": "Original game rule introduced in V0.7."
    },
    {
      "id": "sequence-marion",
      "category": "Chronicle",
      "title": "Before the silence",
      "summary": "Logbook sequence, available after 0 main interventions.",
      "text": "MARION LOGBOOK — The mine no longer answers. The work begins with a link to restore, not a weapon to load. HOOP — We check the lines one by one. No one goes down alone. RESUME — Go to the transmission console. The field controls stay those of the chronicle.",
      "unlockCompleted": 0
    },
    {
      "id": "sequence-delilah",
      "category": "Chronicle",
      "title": "The Delilah",
      "summary": "Logbook sequence, available after 5 main interventions.",
      "text": "HOOP — The Delilah has hit. The bridge isn't answering. Jordan isn't answering. LOGBOOK — Behind the parted plates, the emergency lights replace the bridge's calls. HOOP — There's still a way through the ducts. Don't touch the edges of the breach.",
      "unlockCompleted": 5
    },
    {
      "id": "sequence-ripley",
      "category": "Chronicle",
      "title": "A survivor",
      "summary": "Logbook sequence, available after 9 main interventions.",
      "text": "LOGBOOK — The Narcissus hatch is open. The silence of its cabin isn't like the Marion's. RIPLEY — Before we leave again, show me every access to this shuttle. HOOP — We start with the workshop. The equipment has to work without the network.",
      "unlockCompleted": 9
    },
    {
      "id": "sequence-descent",
      "category": "Chronicle",
      "title": "The route under the clouds",
      "summary": "Logbook sequence, available after 16 main interventions.",
      "text": "LOGBOOK — The descent control responds. The concession's beacons become the only landmarks. HOOP — Keep this frequency. We'll need it to find the way back. LOGBOOK — The transfer still has to be made through the shuttle passage. This sequence doesn't move the player.",
      "unlockCompleted": 16
    },
    {
      "id": "sequence-cage",
      "category": "Chronicle",
      "title": "The shaft no longer answers",
      "summary": "Logbook sequence, available after 20 main interventions.",
      "text": "LOGBOOK — The cage ends its run with a clang of metal. The cable goes taut, then stops responding. HOOP — This cage won't go back up. The second shaft is our only way out. LOGBOOK — The route back changes. The mine markers still have to be put back in service.",
      "unlockCompleted": 20
    },
    {
      "id": "sequence-bones",
      "category": "Chronicle",
      "title": "What was there before",
      "summary": "Logbook sequence, available after 27 main interventions.",
      "text": "LOGBOOK — The beams leave the rock to follow shapes the concession didn't build. RIPLEY — These remains weren't human. We have to leave this chamber. HOOP — Keep the route to the mine behind you. Don't scatter between the ribs.",
      "unlockCompleted": 27
    },
    {
      "id": "sequence-baxter",
      "category": "Chronicle",
      "title": "The second cage",
      "summary": "Logbook sequence, available after 31 main interventions.",
      "text": "HOOP — Baxter! ... The cage keeps going up. He's no longer with us. LOGBOOK — The name stays in the register. The place by the grate stays empty. HOOP — We still need the return cell. It's in the store.",
      "unlockCompleted": 31
    },
    {
      "id": "sequence-sneddon",
      "category": "Chronicle",
      "title": "The last bulkhead",
      "summary": "Logbook sequence, available after 39 main interventions.",
      "text": "HOOP — Sneddon sealed the hold from inside. After the flash, no more movement. LOGBOOK — The quarantine stays closed. The silhouettes stop showing behind the metal. HOOP — The infirmary is still reachable. We go on that way.",
      "unlockCompleted": 39
    },
    {
      "id": "sequence-medical",
      "category": "Chronicle",
      "title": "The hijacked control",
      "summary": "Logbook sequence, available after 42 main interventions.",
      "text": "LOGBOOK — The unit's programme is over. Ripley doesn't wake up. HOOP — The control just changed on its own. Kasyanov isn't responding. I'm taking Ripley back to the Narcissus. LOGBOOK — Ripley has to be carried to the shuttle. This evacuation is played out on the ground.",
      "unlockCompleted": 42
    },
    {
      "id": "sequence-ash",
      "category": "Chronicle",
      "title": "The erased copy",
      "summary": "Logbook sequence, available after 44 main interventions.",
      "text": "LOGBOOK — The outside link is isolated. The local purge no longer receives a new copy. HOOP — The copy is gone. But the automatic clamps died with it. I have to go back to the dock. LOGBOOK — The terminal no longer responds to remote orders. The mechanical locks still wait for a hand.",
      "unlockCompleted": 44
    },
    {
      "id": "sequence-release",
      "category": "Chronicle",
      "title": "The collar opens",
      "summary": "Logbook sequence, available after 46 main interventions.",
      "text": "HOOP — The collar is open. The Narcissus is moving away. LOGBOOK — Ripley and Jones stay aboard the released shuttle. The dock now holds only its clamps. HOOP — The Samson. I have to reach its radio.",
      "unlockCompleted": 46
    },
    {
      "id": "sequence-signal",
      "category": "Chronicle",
      "title": "No answer",
      "summary": "Logbook sequence, available after 48 main interventions.",
      "text": "LOGBOOK — The distress call has been sent. The log keeps the transmission. HOOP — I'm repeating the message on the emergency frequency. LOGBOOK — No answer is confirmed. The story ends here; silence isn't proof of rescue.",
      "unlockCompleted": 48
    },
    {
      "id": "replay-v8",
      "category": "Survival",
      "title": "A rehearsal doesn't erase the route",
      "summary": "Recorded chapters are replayed in a separate slot.",
      "text": "The main logbook, its recovery points and its chapter entries aren't overwritten in rehearsal. Resources and the world state come from the real snapshot. No missing old chapter is rebuilt automatically."
    },
    {
      "id": "sequences-v8",
      "category": "Survival",
      "title": "Picking up the thread",
      "summary": "The sequences are optional and pause the simulation.",
      "text": "Enter or space moves to the next panel; Escape ends the sequence. The texts are original to this adaptation. Turning off their automatic opening removes neither objectives, nor events, nor access to the gallery."
    },
    {
      "id": "v09-manutention",
      "category": "Survival",
      "title": "At arm's length",
      "summary": "Approach a handle and hold X to take the trolley.",
      "text": "The arrows or the walking keys push and pull while X is held. Releasing applies the brakes. The simulation goes on; no remote control, no magic putting back."
    },
    {
      "id": "v09-deux-mains",
      "category": "Survival",
      "title": "Both hands busy",
      "summary": "The trolley rules out sprinting and the torch while you hold it.",
      "text": "An incompatible action releases the handles. You must release X before taking it again. Carrying a cell, Ripley or the recorder stops you taking it."
    },
    {
      "id": "v09-butées",
      "category": "Survival",
      "title": "A marked travel range",
      "summary": "The equipment doesn't leave its handling area.",
      "text": "The limits, the furniture and the reserved accesses stop the movement. This kinematic system isn't a free simulation of the trolley's whole mass."
    },
    {
      "id": "v09-vivants",
      "category": "Survival",
      "title": "No one under the wheels",
      "summary": "A body in the way stops the movement.",
      "text": "The companion and the creatures are neither pushed nor crushed. An attack breaks your grip. Only collisions and lines of sight are changed by the skip."
    },
    {
      "id": "v09-roues",
      "category": "Survival",
      "title": "The wheels echo",
      "summary": "Moving a skip makes noise, even slowly.",
      "text": "The squeaks can start a search in the authorised next room, from an adult already there. A still skip makes no such noise."
    },
    {
      "id": "v09-itinéraire-mobile",
      "category": "Survival",
      "title": "Another path",
      "summary": "Bodies go round the equipment's current position.",
      "text": "The way-round graph is recomputed if the trolley moves. The position belongs to the campaign or rehearsal logbook; the production plans only show the starting spot."
    },
    {
      "id": "v09-cartes-mobiles",
      "category": "Equipment",
      "title": "Handling readout",
      "summary": "N shows the trolleys observed and their current position.",
      "text": "The panel moves nothing. Map M draws their footprint, without revealing enemies. A silhouette hidden on screen doesn't change the skip's real solidity."
    },
    {
      "id": "v09-freins",
      "category": "Equipment",
      "title": "Holding brakes",
      "summary": "Releasing X locks the trolley where it is.",
      "text": "A pause, a loss of focus, a logbook reload or a session change also free your hands. The equipment doesn't go back to its old spot automatically."
    },
    {
      "id": "v09-workshop-cart",
      "category": "Equipment",
      "title": "Workshop trolley",
      "summary": "Mobile equipment of Ship's workshop.",
      "text": "Grab one of the handles with X. Movement, line of sight and the map use the same position. The wheels can alert a creature. No maintenance component is used.",
      "unlockRoom": "workshop"
    },
    {
      "id": "v09-stores-cart",
      "category": "Equipment",
      "title": "Store trolley",
      "summary": "Mobile equipment of Cell store.",
      "text": "Grab one of the handles with X. Movement, line of sight and the map use the same position. The wheels can alert a creature. No maintenance component is used.",
      "unlockRoom": "stores"
    },
    {
      "id": "v09-haul-cart",
      "category": "Equipment",
      "title": "Haulage skip",
      "summary": "Mobile equipment of Haulage gallery.",
      "text": "Grab one of the handles with X. Movement, line of sight and the map use the same position. The wheels can alert a creature. No maintenance component is used.",
      "unlockRoom": "haul"
    },
    {
      "id": "v09-pump-cart",
      "category": "Equipment",
      "title": "Pumping trolley",
      "summary": "Mobile equipment of Pumping station.",
      "text": "Grab one of the handles with X. Movement, line of sight and the map use the same position. The wheels can alert a creature. No maintenance component is used.",
      "unlockRoom": "pump"
    },
    {
      "id": "v09-exchanger-cart",
      "category": "Equipment",
      "title": "Exchanger skip",
      "summary": "Mobile equipment of Exchanger room.",
      "text": "Grab one of the handles with X. Movement, line of sight and the map use the same position. The wheels can alert a creature. No maintenance component is used.",
      "unlockRoom": "exchanger"
    },
    {
      "id": "v09-hold-cart",
      "category": "Equipment",
      "title": "Quarantine skip",
      "summary": "Mobile equipment of Quarantine hold.",
      "text": "Grab one of the handles with X. Movement, line of sight and the map use the same position. The wheels can alert a creature. No maintenance component is used.",
      "unlockRoom": "hold"
    },
    {
      "id": "place-boarding",
      "category": "Places",
      "title": "Boarding vestibule",
      "summary": "D-01",
      "text": "Marion vestibule, benches fixed to the floor and racks. The accesses draw a continuous path to the airlock, the arm and then the Samson.",
      "sourceStatus": "source-place-original-layout",
      "sources": [
        "F02"
      ],
      "unlockRoom": "boarding"
    },
    {
      "id": "place-docking_airlock",
      "category": "Places",
      "title": "Docking airlock",
      "summary": "D-02",
      "text": "Airlock between the vestibule and the arm. Two end bulkheads, pressure control and continuous floor.",
      "sourceStatus": "source-place-original-layout",
      "sources": [
        "F02"
      ],
      "unlockRoom": "docking_airlock"
    },
    {
      "id": "place-docking_arm",
      "category": "Places",
      "title": "Samson docking arm",
      "summary": "D-03",
      "text": "Closed gangway between the Marion's airlock and the Samson's hatch. Glazed segments and dock supports, no open exit to the void.",
      "sourceStatus": "source-place-original-layout",
      "sources": [
        "F02"
      ],
      "unlockRoom": "docking_arm"
    },
    {
      "id": "v10-tool-torch",
      "category": "Equipment",
      "title": "Plasma torch",
      "summary": "Intervention equipment",
      "text": "Pushes back and burns at short range. Narrative preparation at the workshop kept. Power and reserve: original balance.",
      "sourceStatus": "primaire",
      "sources": [
        "F02"
      ],
      "unlockRoom": "boarding"
    },
    {
      "id": "v10-tool-pick",
      "category": "Equipment",
      "title": "Sand pick",
      "summary": "Intervention equipment",
      "text": "Long cutting tool: strikes in front of you. Very close to an adult, the acid blood makes the counter-attack dangerous.",
      "sourceStatus": "primaire",
      "sources": [
        "F02"
      ],
      "unlockRoom": "boarding"
    },
    {
      "id": "v10-tool-thumper",
      "category": "Equipment",
      "title": "Thumper charge",
      "summary": "Intervention equipment",
      "text": "Noisy mining tool. Three impacts can bring down an adult in this balance; neither rate nor ammunition are official values.",
      "sourceStatus": "primaire",
      "sources": [
        "F02"
      ],
      "unlockRoom": "boarding"
    },
    {
      "id": "v10-tool-net",
      "category": "Equipment",
      "title": "Metal-cored net",
      "summary": "Intervention equipment",
      "text": "Wraps a nearby target for four seconds. The individual throw adapts the large fixed net of the story; it isn't a 1:1 reproduction.",
      "sourceStatus": "primaire",
      "sources": [
        "F02"
      ],
      "unlockRoom": "boarding"
    },
    {
      "id": "v10-tool-acid",
      "category": "Equipment",
      "title": "Mining acid projector",
      "summary": "Intervention equipment",
      "text": "Short-range jet. Presence flagged by a review; mechanism, range and damage remain original. No real mixture or process described.",
      "sourceStatus": "secondaire",
      "sources": [
        "F03"
      ],
      "unlockRoom": "boarding"
    },
    {
      "id": "v10-rule-224",
      "category": "Survival",
      "title": "Anchored doors",
      "summary": "Marion · markers",
      "text": "The accesses sit on a back wall or a small connected vestibule; their side returns have a physical footprint.",
      "sourceStatus": "game-design",
      "sources": [],
      "unlockRoom": "bridge"
    },
    {
      "id": "v10-rule-225",
      "category": "Survival",
      "title": "The blood stays dangerous",
      "summary": "Marion · markers",
      "text": "Wounding an adult can leave a corrosive pool. Stepping back before the counter-attack matters as much as the choice of tool.",
      "sourceStatus": "game-design",
      "sources": [],
      "unlockRoom": "bridge"
    },
    {
      "id": "v10-rule-226",
      "category": "Survival",
      "title": "Story and reconstruction",
      "summary": "Marion · markers",
      "text": "A name taken from the story doesn't make this room's reconstructed plan an official one. The maintenance annexes are game additions.",
      "sourceStatus": "game-design",
      "sources": [],
      "unlockRoom": "bridge"
    },
    {
      "id": "v10-rule-227",
      "category": "Survival",
      "title": "The crew is civilian",
      "summary": "Marion · markers",
      "text": "Outfits, hairstyles and builds are varied without adding Marine armour. Ash stays a computer presence, not a body in the walkways.",
      "sourceStatus": "game-design",
      "sources": [],
      "unlockRoom": "bridge"
    }
  ],
  "sources": [
    {
      "id": "S1",
      "title": "Titan Books — Alien: Out of the Shadows",
      "url": "https://titanbooks.com/7683-alien-out-of-the-shadows-book-1/",
      "type": "publisher",
      "supports": "Author, work, Marion, LV-178, trimonite, Ripley and starting point.",
      "checked": "2026-09-29"
    },
    {
      "id": "S2",
      "title": "Audible France — La sortie des profondeurs",
      "url": "https://www.audible.fr/pd/Alien-La-sortie-des-profondeurs-Le-Pilote-Livre-Audio/B01N35S1PY",
      "type": "publisher",
      "supports": "French title of the audio drama and credit to Tim Lebbon / Dirk Maggs.",
      "checked": "2026-09-29"
    },
    {
      "id": "S3",
      "title": "Alien: Out of the Shadows — working synopsis",
      "url": "https://en.wikipedia.org/wiki/Alien%3A_Out_of_the_Shadows",
      "type": "secondary",
      "supports": "Chronology and major narrative consequences. Secondary source, not a line-by-line audit of the novel.",
      "checked": "2026-09-29"
    },
    {
      "id": "S4",
      "title": "AVP Galaxy — comparison with the audio drama",
      "url": "https://www.avpgalaxy.net/literature/reviews/alien-out-of-the-shadows-audio-drama/",
      "type": "secondary",
      "supports": "Differences in how Ash is presented between novel and audio; limits and gaps flagged.",
      "checked": "2026-09-29"
    }
  ],
  "canon": {
    "reference": "Out of the Shadows — novel as narrative reference; audio flagged separately",
    "year": 2159,
    "anchors": [
      "The Marion works LV-178; the Samson and Delilah shuttles are tied to the crisis.",
      "Hoop and Ripley take part in the escape attempt.",
      "Ash acts in computer form.",
      "The search for a cell leads below the surface, then into a buried wreck.",
      "Jones stays protected in the Narcissus.",
      "The ending includes Ripley's departure, Ash's removal and Hoop's transmission."
    ],
    "exclusions": [
      "No USCM military campaign.",
      "No final Queen added as a fact of the novel.",
      "No forced link between fossil builders and Engineers.",
      "No future rescue of Hoop claimed.",
      "No mixing with Sea of Sorrows."
    ],
    "caveat": "Unofficial playable adaptation. The full text of the novel and the audio drama hasn't been audited line by line; maps, dialogue, interactions and follow-up sequences are game creations. Individual staging and final art still partial in V0.3.",
    "sources": [
      "S1",
      "S2",
      "S3",
      "S4"
    ],
    "v02_notes": [
      "New lines and original NPC positions; no dialogue from the novel or the audio drama reproduced.",
      "Original annexes, not official plans of the Marion.",
      "Losses suggested by signal and state, not full cutscenes from the book."
    ],
    "v03_notes": [
      "Three original follow-up sequences, without rewriting the story's outcomes.",
      "Locally discovered map and gameplay lighting, not official plans or behaviour from the novel."
    ]
  },
  "edition": "The Marion, room by room",
  "stateSchema": 10,
  "interactables": [
    {
      "id": "marion-note-01",
      "kind": "archive",
      "room": "rec",
      "x": 600,
      "y": 88,
      "title": "One chair too many",
      "body": "Baxter left a cup behind the counter. The bottom has dried. Someone will have to remind him to sleep before his next watch.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-02",
      "kind": "archive",
      "room": "rec",
      "x": 1250,
      "y": 88,
      "title": "The same song",
      "body": "The player always skips at the same place. No one fixes it: for once, something aboard warns us before it repeats itself.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-03",
      "kind": "archive",
      "room": "bridge",
      "x": 1500,
      "y": 88,
      "title": "Watch list",
      "body": "Mining relay: no answer. Request for a check sent. Don't erase the last hour of reception.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-04",
      "kind": "archive",
      "room": "maintenance",
      "x": 700,
      "y": 88,
      "title": "Power coming back",
      "body": "A line cut at the desk can stay powered by the backup. Isolate here before touching the switch.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-05",
      "kind": "archive",
      "room": "maintenance",
      "x": 1450,
      "y": 88,
      "title": "A duplicate order",
      "body": "The same restart request came back with two identifiers. The manifold only has one valve.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-06",
      "kind": "archive",
      "room": "medical",
      "x": 910,
      "y": 88,
      "title": "The patient comes first",
      "body": "The remote desk doesn't get to decide who goes into the unit. Keep local control as long as the network is uncertain.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-07",
      "kind": "archive",
      "room": "workshop",
      "x": 1140,
      "y": 88,
      "title": "Work tools",
      "body": "This equipment was never meant to hold a line of defence. The tanks are small. So are the refills.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-08",
      "kind": "archive",
      "room": "cockpit",
      "x": 1080,
      "y": 88,
      "title": "Before departure",
      "body": "Remove the network assistance. Check the clamps. Wait for the signal from the hold. The pilot wants to hear voices, not indicator lights.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-09",
      "kind": "archive",
      "room": "landing",
      "x": 1950,
      "y": 88,
      "title": "Dust on the beacons",
      "body": "The eastern beacon disappears when the wind turns. Keep the building at your back until the first shelter.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-10",
      "kind": "archive",
      "room": "drain",
      "x": 680,
      "y": 88,
      "title": "The second path",
      "body": "The manifold is noisy but its bypass joins the haulage line. If the pump fails, don't go back under the pipe.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-11",
      "kind": "archive",
      "room": "drain",
      "x": 1620,
      "y": 88,
      "title": "High level",
      "body": "The marks on the wall are above our knees. That isn't today's runoff.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-12",
      "kind": "archive",
      "room": "refuge",
      "x": 1210,
      "y": 88,
      "title": "There's still a reserve",
      "body": "The field locker holds what's left from the last shift. Only take what you can carry.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-13",
      "kind": "archive",
      "room": "vein",
      "x": 1700,
      "y": 88,
      "title": "A noise with no machine",
      "body": "The drill was stopped. I still felt the vibrations in my soles.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-14",
      "kind": "archive",
      "room": "alcove",
      "x": 640,
      "y": 88,
      "title": "These aren't our bones",
      "body": "The proportions match nothing in the ship's records. Don't give a name to what we haven't understood.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-15",
      "kind": "archive",
      "room": "alcove",
      "x": 1450,
      "y": 88,
      "title": "A passage without tools",
      "body": "The wall curves towards a second opening. No lock, no control: just a breach wide enough to get through.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-note-16",
      "kind": "archive",
      "room": "narcissus",
      "x": 1080,
      "y": 88,
      "title": "Near the crate",
      "body": "Jones is here. The compartment is calm. Close behind you, gently.",
      "prop": "terminal",
      "hold": 0.65
    },
    {
      "id": "marion-cache-01",
      "kind": "cache",
      "room": "rec",
      "x": 1450,
      "y": 88,
      "title": "Field kit",
      "resource": "kits",
      "amount": 1,
      "prop": "cabinet",
      "hold": 0.9,
      "renderAfterCollection": true
    },
    {
      "id": "marion-cache-02",
      "kind": "cache",
      "room": "workshop",
      "x": 1320,
      "y": 88,
      "title": "Torch refill",
      "resource": "fuel",
      "amount": 25,
      "prop": "cabinet",
      "hold": 0.9,
      "renderAfterCollection": true,
      "placementRule": "Threshold setback: horizontal clearance over 150 units to separate the control from the door."
    },
    {
      "id": "marion-cache-03",
      "kind": "cache",
      "room": "maintenance",
      "x": 1170,
      "y": 88,
      "title": "Sound beacons",
      "resource": "decoys",
      "amount": 2,
      "prop": "cabinet",
      "hold": 0.9,
      "renderAfterCollection": true
    },
    {
      "id": "marion-cache-04",
      "kind": "cache",
      "room": "control",
      "x": 1400,
      "y": 88,
      "title": "Field kit",
      "resource": "kits",
      "amount": 1,
      "prop": "cabinet",
      "hold": 0.9,
      "renderAfterCollection": true
    },
    {
      "id": "marion-cache-05",
      "kind": "cache",
      "room": "drain",
      "x": 1100,
      "y": 88,
      "title": "Torch refill",
      "resource": "fuel",
      "amount": 20,
      "prop": "cabinet",
      "hold": 0.9,
      "renderAfterCollection": true
    },
    {
      "id": "marion-cache-06",
      "kind": "cache",
      "room": "refuge",
      "x": 1460,
      "y": 88,
      "title": "Sound beacons",
      "resource": "decoys",
      "amount": 2,
      "prop": "cabinet",
      "hold": 0.9,
      "renderAfterCollection": true
    },
    {
      "id": "marion-cache-07",
      "kind": "cache",
      "room": "stores",
      "x": 1650,
      "y": 88,
      "title": "Torch refill",
      "resource": "fuel",
      "amount": 25,
      "prop": "cabinet",
      "hold": 0.9,
      "renderAfterCollection": true
    },
    {
      "id": "marion-cache-08",
      "kind": "cache",
      "room": "medical",
      "x": 1120,
      "y": 88,
      "title": "Field kit",
      "resource": "kits",
      "amount": 1,
      "prop": "cabinet",
      "hold": 0.9,
      "renderAfterCollection": true
    },
    {
      "id": "valve-aux-steam",
      "kind": "valve",
      "room": "maintenance",
      "x": 760,
      "y": 88,
      "title": "Close the bypass",
      "hazard": "aux-steam",
      "prop": "valve",
      "hold": 1
    },
    {
      "id": "valve-drain-steam",
      "kind": "valve",
      "room": "drain",
      "x": 1000,
      "y": 88,
      "title": "Close the bypass",
      "hazard": "drain-steam",
      "prop": "valve",
      "hold": 1
    },
    {
      "id": "valve-pump-steam",
      "kind": "valve",
      "room": "pump",
      "x": 1410,
      "y": 88,
      "title": "Close the bypass",
      "hazard": "pump-steam",
      "prop": "valve",
      "hold": 1
    },
    {
      "id": "hide-junction",
      "kind": "hide",
      "room": "junction",
      "x": 1090,
      "y": 88,
      "hold": 0.35,
      "title": "Duct recess",
      "body": "Switch off the lamp and slip into the shadow. A creature that sees you go in won't be fooled.",
      "visualY": 12
    },
    {
      "id": "hide-engineering",
      "kind": "hide",
      "room": "engineering",
      "x": 1320,
      "y": 88,
      "hold": 0.35,
      "title": "Maintenance bay",
      "body": "Switch off the lamp and slip into the shadow. A creature that sees you go in won't be fooled.",
      "visualY": 12
    },
    {
      "id": "hide-samson",
      "kind": "hide",
      "room": "samson",
      "x": 1300,
      "y": 88,
      "hold": 0.35,
      "title": "Recess between the cradles",
      "body": "Switch off the lamp and slip into the shadow. A creature that sees you go in won't be fooled.",
      "visualY": 12
    },
    {
      "id": "hide-haul",
      "kind": "hide",
      "room": "haul",
      "x": 1970,
      "y": 88,
      "hold": 0.35,
      "title": "Signal shelter",
      "body": "Switch off the lamp and slip into the shadow. A creature that sees you go in won't be fooled.",
      "visualY": 12,
      "placementRule": "Threshold setback: horizontal clearance over 150 units to separate the control from the door."
    },
    {
      "id": "hide-pump",
      "kind": "hide",
      "room": "pump",
      "x": 1660,
      "y": 88,
      "hold": 0.35,
      "title": "Manifold niche",
      "body": "Switch off the lamp and slip into the shadow. A creature that sees you go in won't be fooled.",
      "visualY": 12,
      "placementRule": "Threshold setback: horizontal clearance over 150 units to separate the control from the door."
    },
    {
      "id": "hide-vein",
      "kind": "hide",
      "room": "vein",
      "x": 1690,
      "y": 88,
      "hold": 0.35,
      "title": "Conveyor bay",
      "body": "Switch off the lamp and slip into the shadow. A creature that sees you go in won't be fooled.",
      "visualY": 12
    },
    {
      "id": "hide-vestibule",
      "kind": "hide",
      "room": "vestibule",
      "x": 1580,
      "y": 88,
      "hold": 0.35,
      "title": "Rib recess",
      "body": "Switch off the lamp and slip into the shadow. A creature that sees you go in won't be fooled.",
      "visualY": 12
    },
    {
      "id": "hide-fossils",
      "kind": "hide",
      "room": "fossils",
      "x": 1460,
      "y": 88,
      "hold": 0.35,
      "title": "Hollow behind the remains",
      "body": "Switch off the lamp and slip into the shadow. A creature that sees you go in won't be fooled.",
      "visualY": 12
    },
    {
      "id": "hide-hold",
      "kind": "hide",
      "room": "hold",
      "x": 1610,
      "y": 88,
      "hold": 0.35,
      "title": "Quarantine alcove",
      "body": "Switch off the lamp and slip into the shadow. A creature that sees you go in won't be fooled.",
      "visualY": 12
    },
    {
      "id": "light-junction",
      "room": "junction",
      "x": 1520,
      "y": 130,
      "kind": "light",
      "title": "Walkway lighting",
      "hold": 0.5,
      "purpose": "Isolate the walkway's light strips; the emergency markers stay powered.",
      "sourceStatus": "original-gameplay",
      "runSeconds": null,
      "coolSeconds": null
    },
    {
      "id": "light-engineering",
      "room": "engineering",
      "x": 1150,
      "y": 130,
      "kind": "light",
      "title": "Auxiliary light strips",
      "hold": 0.5,
      "purpose": "Lighting control separate from the objectives' distribution.",
      "sourceStatus": "original-gameplay",
      "runSeconds": null,
      "coolSeconds": null
    },
    {
      "id": "light-workshop",
      "room": "workshop",
      "x": 300,
      "y": 130,
      "kind": "light",
      "title": "Workshop lighting",
      "hold": 0.5,
      "purpose": "Lets you control the strips locally without interrupting the torch.",
      "sourceStatus": "original-gameplay",
      "runSeconds": null,
      "coolSeconds": null
    },
    {
      "id": "light-haul",
      "room": "haul",
      "x": 2140,
      "y": 140,
      "kind": "light",
      "title": "Haulage light strips",
      "hold": 0.5,
      "purpose": "Keep the signage and cut only the gallery's strips.",
      "sourceStatus": "original-gameplay",
      "runSeconds": null,
      "coolSeconds": null
    },
    {
      "id": "light-pump",
      "room": "pump",
      "x": 1160,
      "y": 140,
      "kind": "light",
      "title": "Pumping lighting",
      "hold": 0.5,
      "purpose": "Control outside the pressure zone; independent of the valves.",
      "sourceStatus": "original-gameplay",
      "runSeconds": null,
      "coolSeconds": null
    },
    {
      "id": "light-hold",
      "room": "hold",
      "x": 1260,
      "y": 135,
      "kind": "light",
      "title": "Hold light strips",
      "hold": 0.5,
      "purpose": "Lighting circuit independent of the containment closure.",
      "sourceStatus": "original-gameplay",
      "runSeconds": null,
      "coolSeconds": null
    },
    {
      "id": "noise-workshop",
      "room": "workshop",
      "x": 1780,
      "y": 140,
      "kind": "machine",
      "title": "Test compressor",
      "hold": 0.8,
      "purpose": "Restart a compressor fixed to the workbench to cover your movement.",
      "sourceStatus": "original-gameplay",
      "runSeconds": 10,
      "coolSeconds": 18
    },
    {
      "id": "noise-haul",
      "room": "haul",
      "x": 510,
      "y": 140,
      "kind": "machine",
      "title": "Hopper vibrator",
      "hold": 0.8,
      "purpose": "Starts a sound test at the hopper, without changing the objectives.",
      "sourceStatus": "original-gameplay",
      "runSeconds": 10,
      "coolSeconds": 18
    },
    {
      "id": "noise-pump",
      "room": "pump",
      "x": 410,
      "y": 145,
      "kind": "machine",
      "title": "Rinse cycle",
      "hold": 0.8,
      "purpose": "A bypass pump can draw an adult out of its line of sight.",
      "sourceStatus": "original-gameplay",
      "runSeconds": 10,
      "coolSeconds": 18
    },
    {
      "id": "noise-drain",
      "room": "drain",
      "x": 1330,
      "y": 135,
      "kind": "machine",
      "title": "Settling blower",
      "hold": 0.8,
      "purpose": "Run the blower for ten seconds, then wait for it to cool down.",
      "sourceStatus": "original-gameplay",
      "runSeconds": 10,
      "coolSeconds": 18
    },
    {
      "id": "salvage-01",
      "kind": "salvage",
      "room": "engineering",
      "x": 350,
      "y": 88,
      "hold": 0.9,
      "amount": 3,
      "title": "Maintenance parts",
      "purpose": "Single collection of three components; the locker stays open and empty.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "salvage-02",
      "kind": "salvage",
      "room": "maintenance",
      "x": 400,
      "y": 88,
      "hold": 0.9,
      "amount": 3,
      "title": "Maintenance parts",
      "purpose": "Single collection of three components; the locker stays open and empty.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "salvage-03",
      "kind": "salvage",
      "room": "breach",
      "x": 885,
      "y": 88,
      "hold": 0.9,
      "amount": 3,
      "title": "Maintenance parts",
      "purpose": "Single collection of three components; the locker stays open and empty.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "salvage-04",
      "kind": "salvage",
      "room": "rec",
      "x": 355,
      "y": 88,
      "hold": 0.9,
      "amount": 3,
      "title": "Maintenance parts",
      "purpose": "Single collection of three components; the locker stays open and empty.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "salvage-05",
      "kind": "salvage",
      "room": "stores",
      "x": 935,
      "y": 88,
      "hold": 0.9,
      "amount": 3,
      "title": "Maintenance parts",
      "purpose": "Single collection of three components; the locker stays open and empty.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "salvage-06",
      "kind": "salvage",
      "room": "control",
      "x": 300,
      "y": 88,
      "hold": 0.9,
      "amount": 3,
      "title": "Maintenance parts",
      "purpose": "Single collection of three components; the locker stays open and empty.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "salvage-07",
      "kind": "salvage",
      "room": "refuge",
      "x": 280,
      "y": 88,
      "hold": 0.9,
      "amount": 3,
      "title": "Maintenance parts",
      "purpose": "Single collection of three components; the locker stays open and empty.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "salvage-08",
      "kind": "salvage",
      "room": "drain",
      "x": 1855,
      "y": 88,
      "hold": 0.9,
      "amount": 3,
      "title": "Maintenance parts",
      "purpose": "Single collection of three components; the locker stays open and empty.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "fabricator-workshop",
      "kind": "fabricator",
      "room": "workshop",
      "x": 930,
      "y": 88,
      "hold": 0.5,
      "title": "Marion workbench",
      "purpose": "Reassemble the parts found into survival resources, only at this workbench.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "fabricator-refuge",
      "kind": "fabricator",
      "room": "refuge",
      "x": 710,
      "y": 88,
      "hold": 0.5,
      "title": "Concession workbench",
      "purpose": "Reassemble the parts found into survival resources, only at this workbench.",
      "sourceStatus": "original-gameplay"
    },
    {
      "id": "v07-isolate",
      "kind": "excursion",
      "operation": "isolate",
      "room": "return_gallery",
      "x": 440,
      "y": 130,
      "hold": 1.1,
      "title": "Close the broken inlet",
      "purpose": "Optional physical intervention, no pause. The inlet is closed. The return pipe still has to be opened.",
      "sourceStatus": "original-gameplay-v07"
    },
    {
      "id": "v07-bypass",
      "kind": "excursion",
      "operation": "bypass",
      "room": "exchanger",
      "x": 590,
      "y": 88,
      "hold": 1.3,
      "title": "Open the return bypass",
      "purpose": "Optional physical intervention, no pause. The circuit now has an outlet. The pump starter is ready.",
      "sourceStatus": "original-gameplay-v07"
    },
    {
      "id": "v07-prime",
      "kind": "excursion",
      "operation": "prime",
      "room": "exchanger",
      "x": 1200,
      "y": 88,
      "hold": 1.5,
      "title": "Start the pumping cycle",
      "purpose": "Optional physical intervention, no pause. The pumps are running. The level drops; they keep going if you leave the room.",
      "sourceStatus": "original-gameplay-v07"
    },
    {
      "id": "v07-unlock",
      "kind": "excursion",
      "operation": "unlock",
      "room": "specimen_store",
      "x": 440,
      "y": 88,
      "hold": 1.1,
      "title": "Unlock the dry cabinet",
      "purpose": "Optional physical intervention, no pause. The cabinet's lock clears. The recorder waits in its cradle.",
      "sourceStatus": "original-gameplay-v07"
    },
    {
      "id": "v07-recover",
      "kind": "excursion",
      "operation": "recover",
      "room": "specimen_store",
      "x": 870,
      "y": 88,
      "hold": 1,
      "title": "Strap on the recorder",
      "purpose": "Optional physical intervention, no pause. The unit is strapped to your back. The survey post's reader will open it.",
      "sourceStatus": "original-gameplay-v07"
    },
    {
      "id": "v07-dock",
      "kind": "excursion",
      "operation": "dock",
      "room": "survey",
      "x": 570,
      "y": 88,
      "hold": 1,
      "title": "Connect the recorder to the reader",
      "purpose": "Optional physical intervention, no pause. The reader recognises the unit. Set the phase shift on the next console.",
      "sourceStatus": "original-gameplay-v07"
    },
    {
      "id": "v07-calibrate",
      "kind": "excursion",
      "operation": "calibrate",
      "room": "survey",
      "x": 1080,
      "y": 88,
      "hold": 2,
      "title": "Restore the synchronisation",
      "purpose": "Optional physical intervention, no pause. The chronology holds. The readout still has to be copied to the logbook.",
      "sourceStatus": "original-gameplay-v07"
    },
    {
      "id": "v07-transmit",
      "kind": "excursion",
      "operation": "transmit",
      "room": "survey",
      "x": 1470,
      "y": 88,
      "hold": 1.4,
      "title": "Copy the concession's readout",
      "purpose": "Optional physical intervention, no pause. The pumping readouts are kept. No outside distress call has been sent.",
      "sourceStatus": "original-gameplay-v07"
    },
    {
      "id": "v07-note-1",
      "kind": "archive",
      "room": "return_gallery",
      "x": 1480,
      "y": 88,
      "hold": 0.5,
      "title": "Level mark",
      "body": "The highest mark dates from before the conveyor stopped. No one wanted to log the first overflow. I left the red handwheel half closed; the two pipes mustn't run together any more.",
      "sourceStatus": "original-writing-v07"
    },
    {
      "id": "v07-note-2",
      "kind": "archive",
      "room": "exchanger",
      "x": 1560,
      "y": 88,
      "hold": 0.5,
      "title": "Erased instruction",
      "body": "The unit is only for emptying the gutters. Once started, it stops at the low level. The service passage indicator shares its contact: it can't be opened while the threshold is under water.",
      "sourceStatus": "original-writing-v07"
    },
    {
      "id": "v07-note-3",
      "kind": "archive",
      "room": "survey",
      "x": 300,
      "y": 88,
      "hold": 0.5,
      "title": "Local memory",
      "body": "Every morning I'm asked for a clean readout. The concession runs on equipment that forgets the time as soon as a line drops. So I keep the witness unit off the network.",
      "sourceStatus": "original-writing-v07"
    },
    {
      "id": "v07-note-4",
      "kind": "archive",
      "room": "specimen_store",
      "x": 1410,
      "y": 88,
      "hold": 0.5,
      "title": "Sample inventory",
      "body": "The cylinders hold rock, not answers. The team took another device down to the working face. I keep its last readout in the cabinet, away from the water.",
      "sourceStatus": "original-writing-v07"
    },
    {
      "id": "v10-rack",
      "kind": "armament",
      "room": "boarding",
      "x": 440,
      "y": 88,
      "title": "Intervention rack",
      "hold": 0.65,
      "kit": "mining",
      "minChapter": 3
    },
    {
      "id": "v10-acid-rack",
      "kind": "armament",
      "room": "stores",
      "x": 1380,
      "y": 88,
      "title": "Mining projector locker",
      "hold": 0.65,
      "kit": "acid",
      "minChapter": 7
    }
  ],
  "hazards": [
    {
      "id": "aux-steam",
      "room": "maintenance",
      "x": 990,
      "y": 88,
      "width": 100,
      "period": 8,
      "on": 2.4,
      "valveX": 760,
      "valveY": 88,
      "minChapter": 1
    },
    {
      "id": "drain-steam",
      "room": "drain",
      "x": 1450,
      "y": 30,
      "width": 150,
      "period": 7,
      "on": 2.7,
      "valveX": 1000,
      "valveY": 88,
      "minChapter": 7
    },
    {
      "id": "pump-steam",
      "room": "pump",
      "x": 1660,
      "y": 30,
      "width": 130,
      "period": 9,
      "on": 3,
      "valveX": 1410,
      "valveY": 88,
      "minChapter": 7
    }
  ],
  "crewPlacements": [
    {
      "id": "crew-jordan-0-bridge",
      "character": "jordan",
      "room": "bridge",
      "x": 850,
      "y": 105,
      "start": 0,
      "end": 3,
      "pose": "work"
    },
    {
      "id": "crew-baxter-0-comms",
      "character": "baxter",
      "room": "comms",
      "x": 650,
      "y": 88,
      "start": 0,
      "end": 3,
      "pose": "work"
    },
    {
      "id": "crew-welford-0-workshop",
      "character": "welford",
      "room": "workshop",
      "x": 1000,
      "y": 105,
      "start": 0,
      "end": 12,
      "pose": "work"
    },
    {
      "id": "crew-powell-0-engineering",
      "character": "powell",
      "room": "engineering",
      "x": 1000,
      "y": 105,
      "start": 0,
      "end": 12,
      "pose": "work"
    },
    {
      "id": "crew-kasyanov-0-medical",
      "character": "kasyanov",
      "room": "medical",
      "x": 1550,
      "y": 105,
      "start": 0,
      "end": 12,
      "pose": "work"
    },
    {
      "id": "crew-garcia-6-medical",
      "character": "garcia",
      "room": "medical",
      "x": 540,
      "y": 105,
      "start": 6,
      "end": 12,
      "pose": "work"
    },
    {
      "id": "crew-ripley-6-narcissus",
      "character": "ripley",
      "room": "narcissus",
      "x": 330,
      "y": 16,
      "start": 6,
      "end": 9,
      "pose": "rest"
    },
    {
      "id": "crew-sneddon-9-server",
      "character": "sneddon",
      "room": "server",
      "x": 1290,
      "y": 88,
      "start": 9,
      "end": 12,
      "pose": "work"
    },
    {
      "id": "crew-lachance-12-cockpit",
      "character": "lachance",
      "room": "cockpit",
      "x": 570,
      "y": 88,
      "start": 12,
      "end": 18,
      "pose": "work"
    },
    {
      "id": "crew-garcia-12-hangar",
      "character": "garcia",
      "room": "hangar",
      "x": 1920,
      "y": 105,
      "start": 12,
      "end": 14,
      "pose": "work"
    },
    {
      "id": "crew-baxter-21-refuge",
      "character": "baxter",
      "room": "refuge",
      "x": 650,
      "y": 105,
      "start": 21,
      "end": 24,
      "pose": "work"
    },
    {
      "id": "crew-sneddon-21-vein",
      "character": "sneddon",
      "room": "vein",
      "x": 1900,
      "y": 105,
      "start": 21,
      "end": 24,
      "pose": "work"
    },
    {
      "id": "crew-hoop-24-vestibule",
      "character": "hoop",
      "room": "vestibule",
      "x": 990,
      "y": 105,
      "start": 24,
      "end": 27,
      "pose": "work"
    },
    {
      "id": "crew-baxter-24-fossils",
      "character": "baxter",
      "room": "fossils",
      "x": 1600,
      "y": 105,
      "start": 24,
      "end": 27,
      "pose": "work"
    },
    {
      "id": "crew-kasyanov-27-bypass",
      "character": "kasyanov",
      "room": "bypass",
      "x": 1580,
      "y": 88,
      "start": 27,
      "end": 30,
      "pose": "injured"
    },
    {
      "id": "crew-sneddon-27-bypass",
      "character": "sneddon",
      "room": "bypass",
      "x": 1840,
      "y": 88,
      "start": 27,
      "end": 30,
      "pose": "rest"
    },
    {
      "id": "crew-baxter-30-lift_east",
      "character": "baxter",
      "room": "lift_east",
      "x": 910,
      "y": 88,
      "start": 30,
      "end": 31,
      "pose": "injured"
    },
    {
      "id": "crew-ripley-31-stores",
      "character": "ripley",
      "room": "stores",
      "x": 960,
      "y": 105,
      "start": 31,
      "end": 36,
      "pose": "injured"
    },
    {
      "id": "crew-lachance-33-cockpit",
      "character": "lachance",
      "room": "cockpit",
      "x": 570,
      "y": 88,
      "start": 33,
      "end": 36,
      "pose": "work"
    },
    {
      "id": "crew-lachance-36-hangar",
      "character": "lachance",
      "room": "hangar",
      "x": 1810,
      "y": 105,
      "start": 36,
      "end": 37,
      "pose": "work"
    },
    {
      "id": "crew-sneddon-37-hold",
      "character": "sneddon",
      "room": "hold",
      "x": 1830,
      "y": 105,
      "start": 37,
      "end": 39,
      "pose": "injured"
    },
    {
      "id": "crew-kasyanov-39-medical",
      "character": "kasyanov",
      "room": "medical",
      "x": 970,
      "y": 105,
      "start": 39,
      "end": 42,
      "pose": "injured"
    },
    {
      "id": "crew-ripley-39-medical",
      "character": "ripley",
      "room": "medical",
      "x": 1702,
      "y": 18,
      "start": 39,
      "end": 42,
      "pose": "rest"
    },
    {
      "id": "crew-ripley-43-narcissus",
      "character": "ripley",
      "room": "narcissus",
      "x": 330,
      "y": 16,
      "start": 43,
      "end": 48,
      "pose": "rest"
    },
    {
      "id": "v10-crew-welford",
      "character": "welford",
      "room": "boarding",
      "x": 650,
      "y": 112,
      "start": 12,
      "end": 14,
      "pose": "work"
    },
    {
      "id": "v10-crew-powell",
      "character": "powell",
      "room": "boarding",
      "x": 930,
      "y": 112,
      "start": 12,
      "end": 14,
      "pose": "work"
    },
    {
      "id": "v10-crew-kasyanov",
      "character": "kasyanov",
      "room": "boarding",
      "x": 1550,
      "y": 112,
      "start": 12,
      "end": 14,
      "pose": "work"
    },
    {
      "id": "v10-crew-hoop",
      "character": "hoop",
      "room": "boarding",
      "x": 2020,
      "y": 112,
      "start": 12,
      "end": 14,
      "pose": "work"
    }
  ],
  "dialogues": {
    "jordan": [
      [
        "Jordan",
        "The relay isn't answering. Check the auxiliaries before calling the mine again."
      ],
      [
        "Hoop",
        "I'm going through the local controls."
      ]
    ],
    "baxter": [
      [
        "Baxter",
        "The silence is too clean. Even the carrier is gone."
      ],
      [
        "Hoop",
        "Keep the last reception. Don't restart anything on the network."
      ]
    ],
    "welford": [
      [
        "Welford",
        "I've sorted what still holds pressure. The rest, I'm not touching any more."
      ]
    ],
    "powell": [
      [
        "Powell",
        "There's power coming back in the auxiliary gallery. Cut it at the valve, not from the desk."
      ]
    ],
    "kasyanov": [
      [
        "Kasyanov",
        "I'm keeping the unit's control here. If the desk asks you for anything else, tell me."
      ]
    ],
    "garcia": [
      [
        "Garcia",
        "The kits are ready. I'd rather put them back in the cabinet."
      ]
    ],
    "sneddon": [
      [
        "Sneddon",
        "We keep going because staying here doesn't protect us. Look behind, not just ahead."
      ]
    ],
    "lachance": [
      [
        "Lachance",
        "I can fly without their assistance. I need the clamps, the power and a clear signal."
      ]
    ],
    "hoop": [
      [
        "Hoop",
        "We keep a way out. Even if it means going back the way we came."
      ]
    ],
    "ripley": [
      [
        "Ripley",
        "Don't count on the noise to know where it is. Count the exits."
      ]
    ]
  },
  "storyEvents": [
    {
      "at": 3,
      "id": "local",
      "speaker": "Baxter",
      "text": "The relay holds. There's still no one at the end of the line.",
      "effect": "relay"
    },
    {
      "at": 5,
      "id": "impact",
      "speaker": "Hoop",
      "text": "The Delilah has hit. The bridge isn't answering. Jordan isn't answering.",
      "lost": [
        "jordan"
      ],
      "effect": "impact"
    },
    {
      "at": 9,
      "id": "wake",
      "speaker": "Ripley",
      "text": "Before we leave again, show me every access to this shuttle.",
      "effect": "wake"
    },
    {
      "at": 14,
      "id": "garcia",
      "speaker": "Kasyanov",
      "text": "Welford and Powell aren't answering in the vestibule. Garcia is missing too. Fall back.",
      "lost": [
        "garcia",
        "welford",
        "powell"
      ],
      "effect": "seal"
    },
    {
      "at": 20,
      "id": "lift",
      "speaker": "Hoop",
      "text": "This cage won't go back up. The second shaft is our only way out.",
      "effect": "lift"
    },
    {
      "at": 27,
      "id": "bones",
      "speaker": "Ripley",
      "text": "These remains weren't human. We have to leave this chamber.",
      "effect": "reveal"
    },
    {
      "at": 30,
      "id": "wounded",
      "speaker": "Hoop",
      "text": "Kasyanov's arm is hit. Sneddon can't stand any more. We go up together.",
      "injured": [
        "kasyanov",
        "ripley",
        "baxter"
      ],
      "effect": "wounded"
    },
    {
      "at": 31,
      "id": "baxter",
      "speaker": "Hoop",
      "text": "Baxter! ... The cage keeps going up. He's no longer with us.",
      "lost": [
        "baxter"
      ],
      "effect": "lift"
    },
    {
      "at": 37,
      "id": "lachance",
      "speaker": "Hoop",
      "text": "Lachance just fell. The presence followed us to the dock.",
      "lost": [
        "lachance"
      ],
      "effect": "impact"
    },
    {
      "at": 39,
      "id": "sneddon",
      "speaker": "Hoop",
      "text": "Sneddon sealed the hold from inside. After the flash, no more movement.",
      "lost": [
        "sneddon"
      ],
      "effect": "blast"
    },
    {
      "at": 41,
      "id": "consent",
      "speaker": "Ripley",
      "text": "Make these images stop. I don't want to see this place again.",
      "effect": "medpod"
    },
    {
      "at": 42,
      "id": "medpod",
      "speaker": "Hoop",
      "text": "The control just changed on its own. Kasyanov isn't responding. I'm taking Ripley back to the Narcissus.",
      "lost": [
        "kasyanov"
      ],
      "effect": "medpod"
    },
    {
      "at": 44,
      "id": "ash",
      "speaker": "Hoop",
      "text": "The copy is gone. But the automatic clamps died with it. I have to go back to the dock.",
      "effect": "purge"
    },
    {
      "at": 46,
      "id": "goodbye",
      "speaker": "Hoop",
      "text": "The collar is open. The Narcissus is moving away.",
      "effect": "release"
    }
  ],
  "workOrders": {
    "oth-c01-o2": {
      "type": "routing",
      "title": "Local bypass",
      "target": [
        1,
        2,
        1
      ],
      "initial": [
        0,
        0,
        2
      ],
      "labels": [
        "Inlet",
        "Relay",
        "Exit"
      ],
      "hint": "Set the three switches to the combination on the local plate, then engage the contactor."
    },
    "oth-c03-o1": {
      "type": "routing",
      "title": "Local bypass",
      "target": [
        2,
        1,
        0
      ],
      "initial": [
        0,
        2,
        1
      ],
      "labels": [
        "Inlet",
        "Relay",
        "Exit"
      ],
      "hint": "Set the three switches to the combination on the local plate, then engage the contactor."
    },
    "oth-c05-o3": {
      "type": "routing",
      "title": "Local bypass",
      "target": [
        1,
        0,
        2
      ],
      "initial": [
        2,
        1,
        0
      ],
      "labels": [
        "Inlet",
        "Relay",
        "Exit"
      ],
      "hint": "Set the three switches to the combination on the local plate, then engage the contactor."
    },
    "oth-c06-o3": {
      "type": "routing",
      "title": "Local bypass",
      "target": [
        2,
        2,
        1
      ],
      "initial": [
        0,
        1,
        0
      ],
      "labels": [
        "Inlet",
        "Relay",
        "Exit"
      ],
      "hint": "Set the three switches to the combination on the local plate, then engage the contactor."
    },
    "oth-c07-o3": {
      "type": "routing",
      "title": "Local bypass",
      "target": [
        0,
        2,
        2
      ],
      "initial": [
        1,
        0,
        1
      ],
      "labels": [
        "Inlet",
        "Relay",
        "Exit"
      ],
      "hint": "Set the three switches to the combination on the local plate, then engage the contactor."
    },
    "oth-c01-o3": {
      "type": "sequence",
      "title": "Backup bus",
      "sequence": [
        "isolate",
        "lock",
        "connect",
        "test"
      ],
      "hint": "Follow the order on the maintenance plate. A command out of sequence confirms no step."
    },
    "oth-c04-o1": {
      "type": "sequence",
      "title": "Torch preparation",
      "sequence": [
        "isolate",
        "connect",
        "test"
      ],
      "hint": "Follow the order on the maintenance plate. A command out of sequence confirms no step."
    },
    "oth-c07-o1": {
      "type": "sequence",
      "title": "Cage brake",
      "sequence": [
        "lock",
        "connect",
        "test"
      ],
      "hint": "Follow the order on the maintenance plate. A command out of sequence confirms no step."
    },
    "oth-c08-o3": {
      "type": "sequence",
      "title": "Drill arm",
      "sequence": [
        "isolate",
        "lock",
        "test"
      ],
      "hint": "Follow the order on the maintenance plate. A command out of sequence confirms no step."
    },
    "oth-c11-o1": {
      "type": "sequence",
      "title": "Secondary cage",
      "sequence": [
        "lock",
        "connect",
        "test"
      ],
      "hint": "Follow the order on the maintenance plate. A command out of sequence confirms no step."
    },
    "oth-c14-o1": {
      "type": "sequence",
      "title": "Medical unit — power",
      "sequence": [
        "isolate",
        "connect",
        "test"
      ],
      "hint": "Follow the order on the maintenance plate. A command out of sequence confirms no step."
    },
    "oth-c02-o1": {
      "type": "pressure",
      "title": "Dock manifold",
      "initial": 85,
      "target": 35,
      "tolerance": 5,
      "hint": "Set the pressure in the marked zone, then lock the circuit."
    },
    "oth-c08-o1": {
      "type": "pressure",
      "title": "Manifold purge",
      "initial": 90,
      "target": 40,
      "tolerance": 5,
      "hint": "Set the pressure in the marked zone, then lock the circuit."
    },
    "oth-c14-o2": {
      "type": "sequence",
      "title": "Medical unit — ship programme",
      "sequence": [
        "local",
        "consent",
        "scan",
        "stasis"
      ],
      "hint": "The programme is fictional: local control, Ripley's consent, monitor reading, then stasis."
    },
    "oth-c15-o2": {
      "type": "sequence",
      "title": "Copy purge",
      "sequence": [
        "isolate",
        "local",
        "purge",
        "test"
      ],
      "hint": "Isolate the network before the purge. Otherwise a copy could be put back in."
    },
    "oth-c16-o3": {
      "type": "tuning",
      "title": "Distress call",
      "initial": 20,
      "target": 65,
      "tolerance": 3,
      "hint": "Tune the carrier to mark 65, then transmit. No reception is guaranteed."
    }
  },
  "releaseName": "The Marion, room by room",
  "companions": [
    {
      "id": "baxter-refuge",
      "character": "baxter",
      "name": "Baxter",
      "start": 22,
      "end": 24,
      "room": "refuge",
      "x": 650,
      "y": 105,
      "speed": 177,
      "radio": "I'm right behind you. Don't close anything before I'm through.",
      "purpose": "Route shelter → working face. The next relay stays scripted."
    },
    {
      "id": "hoop-derelict",
      "character": "hoop",
      "name": "Hoop",
      "start": 24,
      "end": 30,
      "room": "vestibule",
      "x": 990,
      "y": 105,
      "speed": 197,
      "radio": "The accesses are narrow. Give me a sign before you move on.",
      "purpose": "Ripley leads into the wreck. The escort ends before the change of character."
    },
    {
      "id": "ripley-return",
      "character": "ripley",
      "name": "Ripley",
      "start": 31,
      "end": 36,
      "room": "stores",
      "x": 960,
      "y": 105,
      "speed": 165,
      "radio": "I can walk. Tell me before you leave this room.",
      "purpose": "Supplies taken back to the Samson. The medical scene and the later carrying stay separate."
    }
  ],
  "pursuitRules": {
    "edges": [
      "e19",
      "e20",
      "e22",
      "e23",
      "e24",
      "e25",
      "e26",
      "e27",
      "e32",
      "oth-annex-drain-0",
      "oth-annex-drain-1",
      "oth-annex-alcove-0",
      "oth-annex-alcove-1",
      "service-mine",
      "v07-haul-return",
      "v07-return-exchange",
      "v07-exchange-vein"
    ],
    "memory": 18,
    "crossingTime": 1.4,
    "maxAdultsPerRoom": 2,
    "safeRooms": [
      "bridge",
      "medical",
      "refuge",
      "narcissus",
      "cockpit",
      "stores",
      "landing",
      "lift_east"
    ],
    "purpose": "An adult only follows the last exit seen or heard. No path computed to an off-screen player; no extra spawn."
  },
  "bulkheads": [
    {
      "edge": "e03",
      "holdSeconds": 14,
      "breakSeconds": 5.5,
      "jamSeconds": 35,
      "label": "Walkway / distribution"
    },
    {
      "edge": "e08",
      "holdSeconds": 14,
      "breakSeconds": 5.5,
      "jamSeconds": 35,
      "label": "Distribution / workshop"
    },
    {
      "edge": "e19",
      "holdSeconds": 14,
      "breakSeconds": 5.5,
      "jamSeconds": 35,
      "label": "Shaft bottom / haulage"
    },
    {
      "edge": "e20",
      "holdSeconds": 14,
      "breakSeconds": 5.5,
      "jamSeconds": 35,
      "label": "Haulage / pumping"
    },
    {
      "edge": "e22",
      "holdSeconds": 14,
      "breakSeconds": 5.5,
      "jamSeconds": 35,
      "label": "Haulage / working face"
    },
    {
      "edge": "e32",
      "holdSeconds": 14,
      "breakSeconds": 5.5,
      "jamSeconds": 35,
      "label": "Pumping / working face"
    },
    {
      "edge": "oth-annex-drain-0",
      "holdSeconds": 14,
      "breakSeconds": 5.5,
      "jamSeconds": 35,
      "label": "Haulage / settling"
    },
    {
      "edge": "oth-annex-drain-1",
      "holdSeconds": 14,
      "breakSeconds": 5.5,
      "jamSeconds": 35,
      "label": "Pumping / settling"
    }
  ],
  "acoustics": {
    "edges": [
      "e19",
      "e20",
      "e22",
      "e23",
      "e24",
      "e25",
      "e26",
      "e27",
      "e32",
      "oth-annex-drain-0",
      "oth-annex-drain-1",
      "oth-annex-alcove-0",
      "oth-annex-alcove-1",
      "service-mine",
      "v07-haul-return",
      "v07-return-exchange",
      "v07-exchange-vein"
    ],
    "range": 980,
    "memory": 12,
    "pulseInterval": 2,
    "listenRange": 780,
    "sealedTransmission": 0.18,
    "maskRadius": 540,
    "decoyMemorySeconds": 80,
    "decoyInspectSeconds": 0.75,
    "decoySameAreaLimit": 2,
    "maxResiduesPerRoom": 12,
    "maxLures": 6
  },
  "maintenance": {
    "repairs": [
      {
        "id": "repair-medical",
        "edge": "service-medical",
        "a": "rec",
        "b": "medical",
        "xA": 925,
        "xB": 1530,
        "title": "Sanitary walkway",
        "minChapter": 0,
        "cost": 3,
        "description": "Put the passage from the rest mess to the infirmary back in service. The medical deck stays reachable by the main walkway.",
        "stages": [
          {
            "label": "Remove the cover",
            "hold": 1.1,
            "cost": 0
          },
          {
            "label": "Replace the connectors",
            "hold": 2,
            "cost": 3
          },
          {
            "label": "Test the door return",
            "hold": 1.6,
            "cost": 0
          }
        ]
      },
      {
        "id": "repair-cargo",
        "edge": "service-cargo",
        "a": "workshop",
        "b": "hangar",
        "xA": 630,
        "xB": 390,
        "title": "Handling link",
        "minChapter": 3,
        "cost": 3,
        "description": "Connect the workshop to the hangar by the trolley route. The airlocks and campaign steps stay unchanged.",
        "stages": [
          {
            "label": "Remove the cover",
            "hold": 1.1,
            "cost": 0
          },
          {
            "label": "Replace the connectors",
            "hold": 2,
            "cost": 3
          },
          {
            "label": "Test the door return",
            "hold": 1.6,
            "cost": 0
          }
        ]
      },
      {
        "id": "repair-mine",
        "edge": "service-mine",
        "a": "drain",
        "b": "vein",
        "xA": 395,
        "xB": 370,
        "title": "Settling crossing",
        "minChapter": 7,
        "cost": 3,
        "description": "Reopen the crossing to the trimonite face. An adult can use this open link; it isn't a refuge.",
        "stages": [
          {
            "label": "Remove the cover",
            "hold": 1.1,
            "cost": 0
          },
          {
            "label": "Replace the connectors",
            "hold": 2,
            "cost": 3
          },
          {
            "label": "Test the door return",
            "hold": 1.6,
            "cost": 0
          }
        ]
      }
    ],
    "maxParts": 30,
    "salvageAmount": 3,
    "recipes": [
      {
        "id": "decoy",
        "title": "Sound unit",
        "cost": 2,
        "resource": "decoys",
        "amount": 1,
        "limit": 12,
        "description": "A portable decoy. Same duration, same effectiveness as the units found."
      },
      {
        "id": "fuel",
        "title": "Torch cartridge",
        "cost": 3,
        "resource": "fuel",
        "amount": 27,
        "limit": 100,
        "description": "27 units of fuel. The cartridge doesn't allow the torch to be used before it's prepared."
      },
      {
        "id": "kit",
        "title": "Emergency restock",
        "cost": 4,
        "resource": "kits",
        "amount": 1,
        "limit": 5,
        "description": "A ready-to-use emergency kit, assembled from the recovered equipment."
      }
    ]
  },
  "excursion": {
    "id": "archives-noyees",
    "title": "The drowned archives",
    "minChapter": 7,
    "rooms": [
      "return_gallery",
      "exchanger",
      "survey",
      "specimen_store"
    ],
    "pumpSeconds": 18,
    "ops": [
      {
        "id": "isolate",
        "room": "return_gallery",
        "x": 440,
        "y": 130,
        "hold": 1.1,
        "title": "Close the broken inlet",
        "visual": "valve",
        "after": "The inlet is closed. The return pipe still has to be opened."
      },
      {
        "id": "bypass",
        "room": "exchanger",
        "x": 590,
        "y": 88,
        "hold": 1.3,
        "title": "Open the return bypass",
        "visual": "valve",
        "after": "The circuit now has an outlet. The pump starter is ready."
      },
      {
        "id": "prime",
        "room": "exchanger",
        "x": 1200,
        "y": 88,
        "hold": 1.5,
        "title": "Start the pumping cycle",
        "visual": "pump",
        "after": "The pumps are running. The level drops; they keep going if you leave the room."
      },
      {
        "id": "unlock",
        "room": "specimen_store",
        "x": 440,
        "y": 88,
        "hold": 1.1,
        "title": "Unlock the dry cabinet",
        "visual": "cabinet",
        "after": "The cabinet's lock clears. The recorder waits in its cradle."
      },
      {
        "id": "recover",
        "room": "specimen_store",
        "x": 870,
        "y": 88,
        "hold": 1,
        "title": "Strap on the recorder",
        "visual": "recorder",
        "after": "The unit is strapped to your back. The survey post's reader will open it."
      },
      {
        "id": "dock",
        "room": "survey",
        "x": 570,
        "y": 88,
        "hold": 1,
        "title": "Connect the recorder to the reader",
        "visual": "reader",
        "after": "The reader recognises the unit. Set the phase shift on the next console."
      },
      {
        "id": "calibrate",
        "room": "survey",
        "x": 1080,
        "y": 88,
        "hold": 2,
        "title": "Restore the synchronisation",
        "visual": "console",
        "after": "The chronology holds. The readout still has to be copied to the logbook."
      },
      {
        "id": "transmit",
        "room": "survey",
        "x": 1470,
        "y": 88,
        "hold": 1.4,
        "title": "Copy the concession's readout",
        "visual": "terminal",
        "after": "The pumping readouts are kept. No outside distress call has been sent."
      }
    ],
    "floods": [
      {
        "room": "return_gallery",
        "left": 260,
        "right": 1720,
        "front": 105
      },
      {
        "room": "exchanger",
        "left": 230,
        "right": 2000,
        "front": 108
      }
    ],
    "rewardRecord": "v07-pump-record"
  },
  "sequences": [
    {
      "id": "marion",
      "at": 0,
      "title": "Before the silence",
      "room": "bridge",
      "effect": "establish",
      "shots": [
        {
          "speaker": "MARION LOGBOOK",
          "text": "The mine no longer answers. The work begins with a link to restore, not a weapon to load.",
          "x": 750,
          "duration": 7,
          "tag": "ESTABLISHING"
        },
        {
          "speaker": "HOOP",
          "text": "We check the lines one by one. No one goes down alone.",
          "x": 1100,
          "duration": 8,
          "tag": "REVERSE SHOT"
        },
        {
          "speaker": "RESUME",
          "text": "Go to the transmission console. The field controls stay those of the chronicle.",
          "x": 500,
          "duration": 9,
          "tag": "RESUME"
        }
      ]
    },
    {
      "id": "delilah",
      "at": 5,
      "title": "The Delilah",
      "room": "breach",
      "effect": "impact",
      "shots": [
        {
          "speaker": "HOOP",
          "text": "The Delilah has hit. The bridge isn't answering. Jordan isn't answering.",
          "x": 850,
          "duration": 7,
          "tag": "ESTABLISHING"
        },
        {
          "speaker": "LOGBOOK",
          "text": "Behind the parted plates, the emergency lights replace the bridge's calls.",
          "x": 1200,
          "duration": 8,
          "tag": "REVERSE SHOT"
        },
        {
          "speaker": "HOOP",
          "text": "There's still a way through the ducts. Don't touch the edges of the breach.",
          "x": 520,
          "duration": 9,
          "tag": "RESUME"
        }
      ]
    },
    {
      "id": "ripley",
      "at": 9,
      "title": "A survivor",
      "room": "narcissus",
      "effect": "arrival",
      "shots": [
        {
          "speaker": "LOGBOOK",
          "text": "The Narcissus hatch is open. The silence of its cabin isn't like the Marion's.",
          "x": 650,
          "duration": 7,
          "tag": "ESTABLISHING"
        },
        {
          "speaker": "RIPLEY",
          "text": "Before we leave again, show me every access to this shuttle.",
          "x": 1050,
          "duration": 8,
          "tag": "REVERSE SHOT"
        },
        {
          "speaker": "HOOP",
          "text": "We start with the workshop. The equipment has to work without the network.",
          "x": 1350,
          "duration": 9,
          "tag": "RESUME"
        }
      ]
    },
    {
      "id": "descent",
      "at": 16,
      "title": "The route under the clouds",
      "room": "cockpit",
      "effect": "flight",
      "shots": [
        {
          "speaker": "LOGBOOK",
          "text": "The descent control responds. The concession's beacons become the only landmarks.",
          "x": 800,
          "duration": 7,
          "tag": "ESTABLISHING"
        },
        {
          "speaker": "HOOP",
          "text": "Keep this frequency. We'll need it to find the way back.",
          "x": 1200,
          "duration": 8,
          "tag": "REVERSE SHOT"
        },
        {
          "speaker": "LOGBOOK",
          "text": "The transfer still has to be made through the shuttle passage. This sequence doesn't move the player.",
          "x": 600,
          "duration": 9,
          "tag": "RESUME"
        }
      ]
    },
    {
      "id": "cage",
      "at": 20,
      "title": "The shaft no longer answers",
      "room": "lift_bottom",
      "effect": "lift",
      "shots": [
        {
          "speaker": "LOGBOOK",
          "text": "The cage ends its run with a clang of metal. The cable goes taut, then stops responding.",
          "x": 950,
          "duration": 7,
          "tag": "ESTABLISHING"
        },
        {
          "speaker": "HOOP",
          "text": "This cage won't go back up. The second shaft is our only way out.",
          "x": 1200,
          "duration": 8,
          "tag": "REVERSE SHOT"
        },
        {
          "speaker": "LOGBOOK",
          "text": "The route back changes. The mine markers still have to be put back in service.",
          "x": 450,
          "duration": 9,
          "tag": "RESUME"
        }
      ]
    },
    {
      "id": "bones",
      "at": 27,
      "title": "What was there before",
      "room": "fossils",
      "effect": "fossils",
      "shots": [
        {
          "speaker": "LOGBOOK",
          "text": "The beams leave the rock to follow shapes the concession didn't build.",
          "x": 950,
          "duration": 7,
          "tag": "ESTABLISHING"
        },
        {
          "speaker": "RIPLEY",
          "text": "These remains weren't human. We have to leave this chamber.",
          "x": 1420,
          "duration": 8,
          "tag": "REVERSE SHOT"
        },
        {
          "speaker": "HOOP",
          "text": "Keep the route to the mine behind you. Don't scatter between the ribs.",
          "x": 500,
          "duration": 9,
          "tag": "RESUME"
        }
      ]
    },
    {
      "id": "baxter",
      "at": 31,
      "title": "The second cage",
      "room": "lift_east",
      "effect": "loss",
      "shots": [
        {
          "speaker": "HOOP",
          "text": "Baxter! ... The cage keeps going up. He's no longer with us.",
          "x": 1050,
          "duration": 7,
          "tag": "ESTABLISHING"
        },
        {
          "speaker": "LOGBOOK",
          "text": "The name stays in the register. The place by the grate stays empty.",
          "x": 720,
          "duration": 8,
          "tag": "REVERSE SHOT"
        },
        {
          "speaker": "HOOP",
          "text": "We still need the return cell. It's in the store.",
          "x": 450,
          "duration": 9,
          "tag": "RESUME"
        }
      ]
    },
    {
      "id": "sneddon",
      "at": 39,
      "title": "The last bulkhead",
      "room": "hold",
      "effect": "blast",
      "shots": [
        {
          "speaker": "HOOP",
          "text": "Sneddon sealed the hold from inside. After the flash, no more movement.",
          "x": 1000,
          "duration": 7,
          "tag": "ESTABLISHING"
        },
        {
          "speaker": "LOGBOOK",
          "text": "The quarantine stays closed. The silhouettes stop showing behind the metal.",
          "x": 650,
          "duration": 8,
          "tag": "REVERSE SHOT"
        },
        {
          "speaker": "HOOP",
          "text": "The infirmary is still reachable. We go on that way.",
          "x": 1350,
          "duration": 9,
          "tag": "RESUME"
        }
      ]
    },
    {
      "id": "medical",
      "at": 42,
      "title": "The hijacked control",
      "room": "medical",
      "effect": "medical",
      "shots": [
        {
          "speaker": "LOGBOOK",
          "text": "The unit's programme is over. Ripley doesn't wake up.",
          "x": 1150,
          "duration": 7,
          "tag": "ESTABLISHING"
        },
        {
          "speaker": "HOOP",
          "text": "The control just changed on its own. Kasyanov isn't responding. I'm taking Ripley back to the Narcissus.",
          "x": 700,
          "duration": 8,
          "tag": "REVERSE SHOT"
        },
        {
          "speaker": "LOGBOOK",
          "text": "Ripley has to be carried to the shuttle. This evacuation is played out on the ground.",
          "x": 1400,
          "duration": 9,
          "tag": "RESUME"
        }
      ]
    },
    {
      "id": "ash",
      "at": 44,
      "title": "The erased copy",
      "room": "narcissus",
      "effect": "purge",
      "shots": [
        {
          "speaker": "LOGBOOK",
          "text": "The outside link is isolated. The local purge no longer receives a new copy.",
          "x": 1000,
          "duration": 7,
          "tag": "ESTABLISHING"
        },
        {
          "speaker": "HOOP",
          "text": "The copy is gone. But the automatic clamps died with it. I have to go back to the dock.",
          "x": 550,
          "duration": 8,
          "tag": "REVERSE SHOT"
        },
        {
          "speaker": "LOGBOOK",
          "text": "The terminal no longer responds to remote orders. The mechanical locks still wait for a hand.",
          "x": 1350,
          "duration": 9,
          "tag": "RESUME"
        }
      ]
    },
    {
      "id": "release",
      "at": 46,
      "title": "The collar opens",
      "room": "dock",
      "effect": "release",
      "shots": [
        {
          "speaker": "HOOP",
          "text": "The collar is open. The Narcissus is moving away.",
          "x": 1100,
          "duration": 7,
          "tag": "ESTABLISHING"
        },
        {
          "speaker": "LOGBOOK",
          "text": "Ripley and Jones stay aboard the released shuttle. The dock now holds only its clamps.",
          "x": 700,
          "duration": 8,
          "tag": "REVERSE SHOT"
        },
        {
          "speaker": "HOOP",
          "text": "The Samson. I have to reach its radio.",
          "x": 450,
          "duration": 9,
          "tag": "RESUME"
        }
      ]
    },
    {
      "id": "signal",
      "at": 48,
      "title": "No answer",
      "room": "cockpit",
      "effect": "signal",
      "shots": [
        {
          "speaker": "LOGBOOK",
          "text": "The distress call has been sent. The log keeps the transmission.",
          "x": 850,
          "duration": 7,
          "tag": "ESTABLISHING"
        },
        {
          "speaker": "HOOP",
          "text": "I'm repeating the message on the emergency frequency.",
          "x": 1200,
          "duration": 8,
          "tag": "REVERSE SHOT"
        },
        {
          "speaker": "LOGBOOK",
          "text": "No answer is confirmed. The story ends here; silence isn't proof of rescue.",
          "x": 550,
          "duration": 9,
          "tag": "RESUME"
        }
      ]
    }
  ],
  "presentationRules": {
    "automatic": true,
    "autoAdvance": false,
    "captionScale": 1,
    "scope": "staged-in-engine-original-vignettes-not-official-film",
    "safeRadius": 620
  },
  "handling": {
    "scope": "bounded-manual-kinematic-no-crushing-no-remote-reset",
    "pushSpeed": 62,
    "pullSpeed": 46,
    "gripRadius": 31,
    "handleOffset": 19,
    "pointClearance": 26,
    "soundInterval": 1.25,
    "carts": [
      {
        "id": "workshop-cart",
        "room": "workshop",
        "propId": "workshop:prop:1",
        "type": "serviceTrolley",
        "x": 1438,
        "y": 142,
        "label": "Workshop trolley",
        "bay": {
          "left": 1350,
          "right": 1540,
          "back": 50,
          "front": 150
        },
        "sourceStatus": "original-gameplay-v09"
      },
      {
        "id": "stores-cart",
        "room": "stores",
        "propId": "stores:prop:5",
        "type": "serviceTrolley",
        "x": 2080,
        "y": 143,
        "label": "Store trolley",
        "bay": {
          "left": 2020,
          "right": 2130,
          "back": 45,
          "front": 150
        },
        "sourceStatus": "original-gameplay-v09"
      },
      {
        "id": "haul-cart",
        "room": "haul",
        "propId": "haul:prop:0",
        "type": "oreTrolley",
        "x": 790,
        "y": 143,
        "label": "Haulage skip",
        "bay": {
          "left": 755,
          "right": 880,
          "back": 47,
          "front": 155
        },
        "sourceStatus": "original-gameplay-v09"
      },
      {
        "id": "pump-cart",
        "room": "pump",
        "propId": "v09-pump-cart",
        "type": "serviceTrolley",
        "x": 785,
        "y": 75,
        "label": "Pumping trolley",
        "bay": {
          "left": 680,
          "right": 850,
          "back": 45,
          "front": 142
        },
        "sourceStatus": "original-gameplay-v09"
      },
      {
        "id": "exchanger-cart",
        "room": "exchanger",
        "propId": "v09-exchanger-cart",
        "type": "oreTrolley",
        "x": 1350,
        "y": 135,
        "label": "Exchanger skip",
        "bay": {
          "left": 1290,
          "right": 1440,
          "back": 65,
          "front": 142
        },
        "sourceStatus": "original-gameplay-v09"
      },
      {
        "id": "hold-cart",
        "room": "hold",
        "propId": "hold:prop:2",
        "type": "oreTrolley",
        "x": 1080,
        "y": 143,
        "label": "Quarantine skip",
        "bay": {
          "left": 960,
          "right": 1140,
          "back": 38,
          "front": 150
        },
        "sourceStatus": "original-gameplay-v09"
      }
    ]
  },
  "fidelity": {
    "sources": [
      {
        "id": "F01",
        "title": "Titan Books — official presentation",
        "url": "https://titanbooks.com/7683-alien-out-of-the-shadows-book-1/",
        "level": "primaire",
        "supports": "Marion, LV-178, trimonite, Hoop and Ripley. No dimensioned plan."
      },
      {
        "id": "F02",
        "title": "Tim Lebbon — authorised excerpt published by JoBlo",
        "url": "https://www.joblo.com/exclusive-excerpt-from-alien-out-of-the-shadows/",
        "level": "primaire",
        "supports": "Vestibule, airlock, docking arm and Samson; torch, pick, metal net and thumper charge. No plans or model sheets."
      },
      {
        "id": "F03",
        "title": "AVPGalaxy — review of the novel",
        "url": "https://www.avpgalaxy.net/literature/reviews/alien-out-of-the-shadows/",
        "level": "secondaire",
        "supports": "Secondary confirmation of the mining equipment, the acid projector and the explosives. Direct check still required."
      },
      {
        "id": "F04",
        "title": "Audible France — audio drama edition",
        "url": "https://www.audible.fr/series/Alien-La-sortie-des-profondeurs-Livres-Audio/B01MYA46WJ",
        "level": "editorial primary",
        "supports": "Identity of the audio drama. A voice cast isn't a face reference."
      }
    ],
    "scope": "Authorised excerpt and editorial sources, not a full rereading of the novel or the audio drama. No 1:1 certification.",
    "missing": [
      {
        "area": "Full map",
        "status": "to be checked",
        "detail": "The plans are reconstructions. Mine levels not described in the sources examined, the whole crew's quarters and all of the wreck's systems are not reconstructed."
      },
      {
        "area": "Vestibule encounter",
        "status": "partielle",
        "detail": "The place and the four weapon families are corrected. The choreography of four adults at once, the broken windows and the full decompression are still to be staged."
      },
      {
        "area": "Weapons and tools",
        "status": "partielle",
        "detail": "Five usable tools are listed, with their origin. The explosives are contextual; no exhaustive inventory of the full novel is certified."
      },
      {
        "area": "Crew appearances",
        "status": "provisoire",
        "detail": "Civilian roles and separate identities; unattested haircuts, heights, complexions and colours are production choices, not official descriptions. No copying of the voice actors' faces."
      },
      {
        "area": "Wreck xenobiology",
        "status": "partielle",
        "detail": "Non-human remains depicted; precise morphology and alien architecture not authenticated. Don't automatically confuse the occupants with the Engineers."
      },
      {
        "area": "Novel and audio drama",
        "status": "to be distinguished",
        "detail": "The variations in staging, dialogue and Ash aren't merged under a claim of exact reproduction."
      }
    ]
  },
  "appearance": {
    "hoop": {
      "suit": "#6d7b65",
      "skin": "#b69679",
      "hair": "#63554a",
      "cut": "short",
      "sx": 1.09,
      "sy": 1.05,
      "status": "provisional visual interpretation",
      "note": "Civilian identity; haircut, build and colours not certified by the excerpts examined. No voice actor's face used."
    },
    "ripley": {
      "suit": "#83969e",
      "skin": "#c4a78c",
      "hair": "#42362f",
      "cut": "curly",
      "sx": 1.02,
      "sy": 1,
      "status": "provisional visual interpretation",
      "note": "Dark curly hair and civilian outfit recall the Alien visual continuity; exact costume for this sequence of the novel not authenticated."
    },
    "kasyanov": {
      "suit": "#abbcb7",
      "skin": "#cfb093",
      "hair": "#655047",
      "cut": "tied",
      "sx": 0.96,
      "sy": 1.01,
      "status": "provisional visual interpretation",
      "note": "Civilian identity; haircut, build and colours not certified by the excerpts examined. No voice actor's face used."
    },
    "garcia": {
      "suit": "#d0c5b3",
      "skin": "#a98468",
      "hair": "#493930",
      "cut": "short",
      "sx": 0.92,
      "sy": 0.96,
      "status": "provisional visual interpretation",
      "note": "Civilian identity; haircut, build and colours not certified by the excerpts examined. No voice actor's face used."
    },
    "baxter": {
      "suit": "#918166",
      "skin": "#b69b81",
      "hair": "#9b8b72",
      "cut": "balding",
      "sx": 1.06,
      "sy": 1.02,
      "status": "provisional visual interpretation",
      "note": "Civilian identity; haircut, build and colours not certified by the excerpts examined. No voice actor's face used."
    },
    "lachance": {
      "suit": "#71818d",
      "skin": "#aa886f",
      "hair": "#3c332c",
      "cut": "short",
      "sx": 1.01,
      "sy": 1.04,
      "status": "provisional visual interpretation",
      "note": "Civilian identity; haircut, build and colours not certified by the excerpts examined. No voice actor's face used."
    },
    "sneddon": {
      "suit": "#8c9f91",
      "skin": "#c4aa8b",
      "hair": "#73564a",
      "cut": "tied",
      "sx": 0.95,
      "sy": 1.01,
      "status": "provisional visual interpretation",
      "note": "Civilian identity; haircut, build and colours not certified by the excerpts examined. No voice actor's face used."
    },
    "jordan": {
      "suit": "#758794",
      "skin": "#bda28c",
      "hair": "#4b433b",
      "cut": "tied",
      "sx": 1.0,
      "sy": 1.04,
      "status": "provisional visual interpretation",
      "note": "Civilian identity; haircut, build and colours not certified by the excerpts examined. No voice actor's face used."
    },
    "welford": {
      "suit": "#9a946d",
      "skin": "#b99a7d",
      "hair": "#716351",
      "cut": "short",
      "sx": 1.04,
      "sy": 1.0,
      "status": "provisional visual interpretation",
      "note": "Civilian identity; haircut, build and colours not certified by the excerpts examined. No voice actor's face used."
    },
    "powell": {
      "suit": "#818c79",
      "skin": "#a3846c",
      "hair": "#403b36",
      "cut": "short",
      "sx": 1.02,
      "sy": 1.04,
      "status": "provisional visual interpretation",
      "note": "Civilian identity; haircut, build and colours not certified by the excerpts examined. No voice actor's face used."
    }
  },
  "armament": [
    {
      "id": "torch",
      "key": "1",
      "name": "Plasma torch",
      "source": "F02",
      "evidence": "primaire",
      "mode": "flamme",
      "range": 250,
      "damage": 24,
      "ammo": "fuel",
      "cost": 9,
      "capacity": 100,
      "description": "Pushes back and burns at short range. Narrative preparation at the workshop kept. Power and reserve: original balance."
    },
    {
      "id": "pick",
      "key": "2",
      "name": "Sand pick",
      "source": "F02",
      "evidence": "primaire",
      "mode": "contact",
      "range": 112,
      "damage": 38,
      "ammo": null,
      "cost": 0,
      "capacity": 1,
      "description": "Long cutting tool: strikes in front of you. Very close to an adult, the acid blood makes the counter-attack dangerous."
    },
    {
      "id": "thumper",
      "key": "3",
      "name": "Thumper charge",
      "source": "F02",
      "evidence": "primaire",
      "mode": "charge",
      "range": 630,
      "damage": 48,
      "ammo": "charges",
      "cost": 1,
      "capacity": 6,
      "description": "Noisy mining tool. Three impacts can bring down an adult in this balance; neither rate nor ammunition are official values."
    },
    {
      "id": "net",
      "key": "4",
      "name": "Metal-cored net",
      "source": "F02",
      "evidence": "primaire",
      "mode": "filet",
      "range": 240,
      "damage": 0,
      "ammo": "nets",
      "cost": 1,
      "capacity": 2,
      "description": "Wraps a nearby target for four seconds. The individual throw adapts the large fixed net of the story; it isn't a 1:1 reproduction."
    },
    {
      "id": "acid",
      "key": "5",
      "name": "Mining acid projector",
      "source": "F03",
      "evidence": "secondaire",
      "mode": "jet",
      "range": 220,
      "damage": 60,
      "ammo": "acid",
      "cost": 1,
      "capacity": 3,
      "description": "Short-range jet. Presence flagged by a review; mechanism, range and damage remain original. No real mixture or process described."
    }
  ],
  "equipmentRegistry": [
    {
      "id": "torch",
      "name": "Plasma torch",
      "status": "utilisable",
      "input": "F / 1",
      "evidence": "primaire",
      "source": "F02",
      "note": "Pushes back and burns at short range. Narrative preparation at the workshop kept. Power and reserve: original balance."
    },
    {
      "id": "pick",
      "name": "Sand pick",
      "status": "utilisable",
      "input": "F / 2",
      "evidence": "primaire",
      "source": "F02",
      "note": "Long cutting tool: strikes in front of you. Very close to an adult, the acid blood makes the counter-attack dangerous."
    },
    {
      "id": "thumper",
      "name": "Thumper charge",
      "status": "utilisable",
      "input": "F / 3",
      "evidence": "primaire",
      "source": "F02",
      "note": "Noisy mining tool. Three impacts can bring down an adult in this balance; neither rate nor ammunition are official values."
    },
    {
      "id": "net",
      "name": "Metal-cored net",
      "status": "utilisable",
      "input": "F / 4",
      "evidence": "primaire",
      "source": "F02",
      "note": "Wraps a nearby target for four seconds. The individual throw adapts the large fixed net of the story; it isn't a 1:1 reproduction."
    },
    {
      "id": "acid",
      "name": "Mining acid projector",
      "status": "utilisable",
      "input": "F / 5",
      "evidence": "secondaire",
      "source": "F03",
      "note": "Short-range jet. Presence flagged by a review; mechanism, range and damage remain original. No real mixture or process described."
    },
    {
      "id": "lamp",
      "name": "Portable lamp",
      "status": "utilisable",
      "input": "L",
      "evidence": "reconstruction / to be checked",
      "source": null,
      "note": "Lighting and detection, visual attached to the character. Model not authenticated."
    },
    {
      "id": "decoy",
      "name": "Portable sound decoy",
      "status": "utilisable",
      "input": "R",
      "evidence": "reconstruction / to be checked",
      "source": null,
      "note": "Gameplay addition, not certified as equipment from the novel."
    },
    {
      "id": "kit",
      "name": "Emergency consumable",
      "status": "utilisable",
      "input": "H",
      "evidence": "reconstruction / to be checked",
      "source": null,
      "note": "Abstract game resource; no real medical protocol."
    },
    {
      "id": "components",
      "name": "Electrical components",
      "status": "utilisable",
      "input": "E / I",
      "evidence": "reconstruction / to be checked",
      "source": null,
      "note": "Three work sites and two workbenches; economy original to the game."
    },
    {
      "id": "return-cell",
      "name": "Return cell",
      "status": "carrying / installation",
      "input": "E",
      "evidence": "reconstruction / to be checked",
      "source": null,
      "note": "Physical objectives kept, capacity and shape reconstructed."
    },
    {
      "id": "recorder",
      "name": "Exchanger recorder",
      "status": "carrying / drop-off",
      "input": "E / T",
      "evidence": "reconstruction / to be checked",
      "source": null,
      "note": "Original annex, not a new declared canonical object."
    },
    {
      "id": "medical",
      "name": "Medical unit / stasis",
      "status": "narrative interaction",
      "input": "E",
      "evidence": "reconstruction / to be checked",
      "source": null,
      "note": "Condensed fictional procedure; device not reproduced 1:1."
    },
    {
      "id": "radio",
      "name": "Radio relay and terminals",
      "status": "narrative interaction",
      "input": "E",
      "evidence": "reconstruction / to be checked",
      "source": null,
      "note": "Transmissions during the objectives; no selectable portable radio."
    },
    {
      "id": "explosives",
      "name": "Mining explosives",
      "status": "contextuel",
      "input": "Campaign event",
      "evidence": "secondaire",
      "source": "F03",
      "note": "Secondary mention F03; no usable portable explosive in this release."
    },
    {
      "id": "rigging",
      "name": "Straps, winches and clamps",
      "status": "scenery / controls",
      "input": "E depending on objective",
      "evidence": "reconstruction / to be checked",
      "source": null,
      "note": "Present in the shuttles and docks; not every strap is simulated."
    },
    {
      "id": "cart",
      "name": "Trolleys and skips",
      "status": "utilisable",
      "input": "X + directions",
      "evidence": "reconstruction / to be checked",
      "source": null,
      "note": "Six physical objects; original devices and plans."
    },
    {
      "id": "suit",
      "name": "Civilian work clothes",
      "status": "worn",
      "input": "passive",
      "evidence": "reconstruction / to be checked",
      "source": null,
      "note": "Differentiated roles, provisional colours and builds."
    },
    {
      "id": "pressure-suit",
      "name": "Detailed pressure suit",
      "status": "to be checked / not simulated",
      "input": "none",
      "evidence": "reconstruction / to be checked",
      "source": null,
      "note": "The sources used don't allow the exact model and use to be certified; no breathable-air simulation is claimed."
    }
  ]
};
