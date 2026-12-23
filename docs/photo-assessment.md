# On-device photo assessment

## What a driver sees

The old scanner produced preset damage and raised prices with photo count. This version draws boxes from an actual detector and asks the driver to confirm the repair. Several views of a dent never become several charges. The selected range appears in text and print exports. A driver can decline all suggestions and complete the planner.

A blank result does not mean the car is undamaged. Photos cannot establish structural integrity, the condition behind a panel, roadworthiness, or an insurer’s payment. Confirm the work with a repair professional.

## Architecture

```mermaid
flowchart LR
  A[Local photos] --> B[Browser worker and YOLO11m]
  B --> C[Possible damage boxes]
  C --> D[Driver confirms one repair]
  D --> E[Published Austin price band]
  E --> F[Notes and print]
  G[Written shop quote] --> H[Deductible comparison]
  H --> F
```

The build script downloads the quantized [Çekicin ONNX export](https://huggingface.co/sosa123454321/cekicin-damage-yolo11m-neg-onnx/tree/ee27c2556a5c873ce2ff959eb7e491bad60c23a8) by commit, checks its SHA-256 and stages [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/deploy.html) assets locally. The browser loads them on demand. It decodes one photo at a time, fits it to a square with padding, normalizes RGB and maps predicted boxes back to the photo. Detection thresholds and overlap suppression use the export’s labels and documentation. Weak signals are marked for review. Scores are internal ranking signals, never repair prices or probabilities of correctness.

The server upload endpoint stays retired. Browser workers, WebAssembly SIMD and image decoding must be available. If inference fails the planner stays usable and supports retry. Removing photos, changing the batch, editing vehicle details or clearing the plan invalidates the selected price. No private key is required.

## Pricing boundaries

These are snapshots of published ranges in Austin-area USD. The four make groups come from Agnelli Bodyworks’ planning guide. Its site describes an upcoming Round Rock opening. These are prospective guide prices, not transaction data. The glass figures cover the Austin market and do not account for a specific VIN.

- Agnelli Bodyworks publishes ranges for [small paintless dents](https://agnellibodyworks.com/pricing/paintless-dent-repair-cost), [paint and scratch repair](https://agnellibodyworks.com/pricing/scratch-repair-cost), [bumpers](https://agnellibodyworks.com/pricing/bumper-repair-cost) and [door, fender or quarter-panel work](https://agnellibodyworks.com/pricing/door-fender-repair-cost).
- [Glass.net](https://www.glass.net/local/tx/austin) lists windshield, side window and rear window replacement ranges.

All 19 pairs of endpoints were checked against the published pages during development. Recheck the groups and prices before release. No estimate is assigned for unsupported items such as tire and lamp damage. One scope cannot estimate an entire collision. There is no extrapolation to other regions or surcharge for extra images.

## Verification and limits

The production build and TypeScript checks ran with the frozen dependency tree. Node tests cover normalization, letterboxing, duplicate suppression, score floors, malformed tensors, repair eligibility and prices. Chrome tests exercise real inference, quote preservation, price removal, exports, rejected model downloads, retry and the original planner. Inspected desktop and narrow-screen captures. Lint was skipped by the existing configuration. Live accounts, physical phones, Safari and insurer integrations were not tested.

For a small diagnostic check I used the first 12 manifest entries and the first three single-label examples each for dent, scratch and shattered glass in the [Çekicin benchmark](https://huggingface.co/datasets/sosa123454321/cekicin-damage-benchmark/tree/main/test1000). Images came from [AutoDamageIQ validation data, VehiDE origin](https://huggingface.co/datasets/tugberkkalay/autodamageiq-vehicle-damage-dataset) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The browser returned at least one matching type for 15 of 21 images and an exact label set for 7. One photo produced no findings. The other five had no overlapping labels. This selected sample contained damaged vehicles only. It cannot measure false positives on intact vehicles, localization accuracy, or actual repair cost error. No body-shop invoices were available for price validation.

The automated vision suite fetches three checksum-pinned samples from the dataset, or reads them from DAMAGE_FIXTURES. Images are excluded from the repository. Use synthetic or authorized photos for evaluation.

## Release constraints

The export is marked AGPL-3.0. The [model card](https://huggingface.co/sosa123454321/cekicin-damage-yolo11m-neg-onnx) identifies the [original fine-tune](https://huggingface.co/shanexf/car-damage-yolo11m-ft) and notes restrictions on CarDD training data. Keep this implementation for noncommercial research. Review rights or replace the model before a product launch. The earlier [planner release checklist](claim-planner.md) still applies.
