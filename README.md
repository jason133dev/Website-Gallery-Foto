# Digital Gallery

<img width="1847" height="950" alt="Digital Gallery Preview" src="https://github.com/user-attachments/assets/deb6426f-e41e-4dc4-a590-bd4c9ac0db7a" />

A lightweight, responsive web application designed to archive and showcase student organization (OSIS) activities and school events. Built with a serverless architecture leveraging Google Drive as a cloud asset repository and Google Apps Script as a RESTful data layer.

**Live Deployment:** [https://gallery-osis.vercel.app](https://gallery-osis.vercel.app)

---

## Architecture Overview

Instead of relying on traditional database hosting, this project utilizes a serverless integration flow:
1. **Asset Storage (Google Drive):** High-resolution event photos are organized and stored in dedicated Google Drive folders.
2. **Backend API (Google Apps Script):** A custom GAS web app script fetches file metadata and generates accessible image endpoints in JSON format.
3. **Client Interface (Vanilla JS):** The frontend asynchronously fetches data from the GAS endpoint and renders a responsive gallery layout categorized by events and recent uploads.


## Key Features
- **Serverless Media Management:** Easily update website gallery contents simply by uploading photos to Google Drive without modifying source code.
- **Categorized Navigation:** Dedicated sections for Home highlights, specific Events, and Recent uploads.
- **Responsive Design:** Fluid grid and typography optimized for both desktop and mobile viewports.


## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend / API:** Google Apps Script (GAS)
- **Storage:** Google Drive
- **Hosting:** Vercel


## Getting Started

To run a local copy of this project on your machine:

1. **Clone the repository and navigate to the project directory:**
   ```bash
   git clone [https://github.com/jason133dev/Website-Gallery-Foto.git](https://github.com/jason133dev/Website-Gallery-Foto.git)
   cd Website-Gallery-Foto
   ```

2. **Run the application:**
   Open `index.html` directly in your browser, or use a local development server such as the **Live Server** extension in VS Code.

---

## Author
**Jason Lee**
- GitHub: [@jason133dev](https://github.com/jason133dev)
