# SpineVision AI

Assistive tool for lumbar spine MRI: segments a sagittal slice into 6 classes (anterior, posteriorA, posteriorB, vertebrae, IVD, sacrum), shows model confidence, and lets the user correct the mask instead of redrawing it.

> Research/education tool. Not a diagnostic device.

## Structure

| Folder | What lives here |
|---|---|
| `/client` | React + Fabric.js: upload, side-by-side viewer, confidence heatmap, correction canvas |
| `/server` | FastAPI (CPU inference), PostgreSQL (sessions, masks) |
| `/ml` | PyTorch + SMP U-Net: data prep, training (Dice + Focal), evaluation (DSC, HD95), checkpoint export, Gradio prototype |

## Flow

`/ml` trains offline → exports checkpoint → `/server` loads it once at startup → `/client` uploads slices and renders results.


## Scope

- In: 2D segmentation, uncertainty overlay, mask correction, batch slices, report export
- Later: YOLO-based foraminal localization (no severity grading)
- Out: diagnosis, 3D volumes, clinical validation

## Dataset

AISSLab LSS-MRI, DOI: 10.17632/rgb77xm3jf.4
