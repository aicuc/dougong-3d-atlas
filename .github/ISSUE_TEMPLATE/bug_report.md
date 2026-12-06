name: "🐞 Bug Report / 3D Rendering Issue"
description: "Report a WebGL rendering glitch, broken callout pin, Web Component issue, or architectural accuracy correction"
title: "[Bug] "
labels: ["bug"]
body:
  - type: textarea
    id: description
    attributes:
      label: What happened?
      placeholder: "Describe the visual, interaction, or architectural terminology issue..."
    validations:
      required: true
  - type: input
    id: environment
    attributes:
      label: Browser, OS & Device
      placeholder: "e.g., Chrome 131 on macOS / Safari iOS 18"
  - type: textarea
    id: repro
    attributes:
      label: Steps or Deep-Link URL to Reproduce
      placeholder: "e.g., Open https://aicuc.github.io/dougong-3d-atlas/?lang=en&assembly=joint&explode=45"
