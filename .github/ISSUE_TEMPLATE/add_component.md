name: "🪵 Add Timber Joint, Dougong Variant, or Historic Landmark"
description: "Propose a new Chinese Sunmao / Japanese Kigumi / European Timber Frame joint, Dougong bracket, or historic wooden temple"
title: "[Add Component] "
labels: ["enhancement", "good first issue"]
body:
  - type: markdown
    attributes:
      value: |
        💡 **Tip**: You can also generate the exact JSON schema visually inside the live app by clicking **`➕ 贡献构件 / Add Joint`** in the top header!
  - type: dropdown
    id: category
    attributes:
      label: Architectural Category
      options:
        - joint (Mortise-Tenon / Kigumi / Timber Framing)
        - dougong (Dougong Bracket Component)
        - roof (Imperial Roof / Truss Curve)
        - beast (Ridge Finial / Eave Beast)
        - landmark (Extant Historic Timber Building)
    validations:
      required: true
  - type: input
    id: names
    attributes:
      label: Component / Landmark Name (Local & English)
      placeholder: "e.g., 金轮继 / Kanawa-Tsugi Keyed Scarf Joint"
    validations:
      required: true
  - type: textarea
    id: mechanics
    attributes:
      label: Structural Mechanics, Seismic Role & 3-Second Field Spotting Tip
      placeholder: "How does it interlock, transfer loads, or how can visitors spot it on site in 3 seconds?"
    validations:
      required: true
  - type: textarea
    id: json_payload
    attributes:
      label: Optional Generated GuanGou JSON Record
      render: json
      placeholder: "Paste JSON copied from the in-app Contributor Wizard (optional)"
