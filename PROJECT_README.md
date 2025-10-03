# ChatGPT to Markdown Converter

A beautiful, modern React application that converts ChatGPT shared conversations into downloadable Markdown files.

![ChatGPT to Markdown](https://img.shields.io/badge/React-18-blue) ![Vite](https://img.shields.io/badge/Vite-5-purple) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

## 🌟 Features

- ✨ **Clean & Modern UI** - Beautiful gradient design with smooth animations
- 🔗 **Simple Input** - Just paste a ChatGPT share link
- 📝 **Preview Mode** - View formatted or raw markdown before downloading
- 💾 **Instant Download** - Export conversations as `.md` files
- 📱 **Responsive Design** - Works perfectly on desktop and mobile
- ⚡ **Fast & Lightweight** - Built with Vite for optimal performance
- 🎯 **Error Handling** - Clear error messages for invalid links

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd chatgpt-to-md
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## 📦 Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 🌐 Deploying to Netlify

### Option 1: Deploy via Netlify UI

1. Push your code to GitHub
2. Go to [Netlify](https://app.netlify.com)
3. Click "Add new site" → "Import an existing project"
4. Connect your GitHub repository
5. Netlify will automatically detect the build settings from `netlify.toml`
6. Click "Deploy site"

### Option 2: Deploy via Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build the project
npm run build

# Deploy
netlify deploy --prod
```

## 🧪 Testing the App

Try with this sample ChatGPT conversation:
```
https://chatgpt.com/share/68d86bac-eff0-8001-91de-98ce01b7e94f
```

## 📂 Project Structure

```
chatgpt-to-md/
├── public/
│   └── _redirects          # Netlify redirects configuration
├── src/
│   ├── components/
│   │   ├── ConversionForm.tsx   # Input form component
│   │   └── PreviewPanel.tsx     # Preview and download component
│   ├── utils/
│   │   ├── chatgptScraper.ts    # Fetches ChatGPT conversations
│   │   └── markdownConverter.ts # Converts to markdown format
│   ├── App.tsx             # Main app component
│   ├── App.css             # App-specific styles
│   ├── index.css           # Global styles
│   └── main.tsx            # Entry point
├── netlify.toml            # Netlify configuration
├── package.json
└── vite.config.ts          # Vite configuration
```

## 🛠️ Technologies Used

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Axios** - HTTP client

## 📝 How It Works

1. User pastes a ChatGPT share link
2. App fetches the shared conversation page
3. Extracts conversation data from the page's JSON structure
4. Converts the conversation to Markdown format
5. Displays a preview with formatting
6. Allows download as a `.md` file

## 🐛 Known Issues

- CORS issues may occur when fetching ChatGPT pages directly from the browser. If this happens, you may need to deploy the app and test it in production, or use a CORS proxy during development.
- ChatGPT may update their share page structure, which could break the scraper. The tool will show an error if this happens.

## 💡 Future Enhancements

- [ ] Support for multiple conversation formats
- [ ] Copy to clipboard functionality
- [ ] Export to other formats (PDF, HTML)
- [ ] Dark mode toggle
- [ ] Conversation statistics
- [ ] Batch conversion support

## 📧 Support

If you encounter any issues or have questions, please open an issue on GitHub.

---

Made with ❤️ for the AI community
