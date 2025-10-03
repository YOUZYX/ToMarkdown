# Deployment Guide for Netlify

## Quick Start

Your app is ready to deploy to Netlify! Follow these steps:

## Method 1: Deploy via GitHub (Recommended)

1. **Initialize Git repository** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit - ChatGPT to Markdown converter"
   ```

2. **Create a GitHub repository**:
   - Go to https://github.com/new
   - Create a new repository (don't initialize with README)
   - Copy the repository URL

3. **Push to GitHub**:
   ```bash
   git remote add origin <your-repo-url>
   git branch -M main
   git push -u origin main
   ```

4. **Deploy on Netlify**:
   - Go to https://app.netlify.com
   - Click "Add new site" → "Import an existing project"
   - Choose "GitHub" and authorize Netlify
   - Select your repository
   - Netlify will auto-detect the build settings from `netlify.toml`
   - Click "Deploy site"

## Method 2: Deploy via Netlify CLI

1. **Install Netlify CLI**:
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**:
   ```bash
   netlify login
   ```

3. **Build the project**:
   ```bash
   npm run build
   ```

4. **Deploy**:
   ```bash
   netlify deploy --prod
   ```

## Method 3: Drag and Drop

1. **Build the project**:
   ```bash
   npm run build
   ```

2. Go to https://app.netlify.com/drop

3. Drag the `dist` folder to the upload area

## Configuration

The app is already configured with:
- ✅ `netlify.toml` - Build and deploy settings
- ✅ `public/_redirects` - SPA routing support
- ✅ Netlify Functions - CORS proxy for ChatGPT API

## Testing After Deployment

1. Once deployed, you'll get a URL like: `https://your-app-name.netlify.app`

2. Test with the sample link:
   ```
   https://chatgpt.com/share/68d86bac-eff0-8001-91de-98ce01b7e94f
   ```

3. The app should:
   - Accept the share link
   - Fetch and parse the conversation
   - Display a preview
   - Allow download as `.md` file

## Custom Domain (Optional)

1. In Netlify dashboard, go to "Domain settings"
2. Click "Add custom domain"
3. Follow the instructions to configure DNS

## Environment Variables

No environment variables are required for this app!

## Troubleshooting

### CORS Issues
- The app uses Netlify Functions to handle CORS
- If you see CORS errors, ensure the function is deployed
- Check the Functions tab in Netlify dashboard

### Build Failures
- Ensure Node.js version is 18 or higher
- Check build logs in Netlify dashboard
- Verify all dependencies are in `package.json`

### Share Link Not Working
- Verify the link format: `https://chatgpt.com/share/xxx`
- Check if the shared conversation is public
- ChatGPT may update their structure - check console for errors

## Next Steps

After deployment:
- ✨ Share your app with others!
- 📱 Test on mobile devices
- 🎨 Customize colors in `App.css`
- 🚀 Add more features from the TODO list

## Support

If you encounter issues:
1. Check Netlify deploy logs
2. Check browser console for errors
3. Verify the ChatGPT share link is valid
4. Open an issue on GitHub

---

Happy deploying! 🚀
