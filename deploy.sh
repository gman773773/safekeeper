#!/bin/bash

# CHK Law Practice Management - Production Deployment Script

echo "🏗️  CHK Law Practice Management - Production Deployment"
echo "=================================================="

# Check if environment variables are set
if [ -z "$VITE_SUPABASE_URL" ] || [ -z "$VITE_SUPABASE_ANON_KEY" ]; then
    echo "❌ Environment variables not set!"
    echo "Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY"
    echo ""
    echo "Example:"
    echo "export VITE_SUPABASE_URL=https://your-project.supabase.co"
    echo "export VITE_SUPABASE_ANON_KEY=your-anon-key"
    exit 1
fi

echo "✅ Environment variables configured"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build the application
echo "🔨 Building application..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo ""
    echo "🚀 Ready for deployment!"
    echo ""
    echo "Next steps:"
    echo "1. Upload 'dist' folder to your web server"
    echo "2. Configure your domain to point to the dist folder"
    echo "3. Ensure HTTPS is enabled"
    echo "4. Share the URL with your team"
    echo ""
    echo "Team login URLs:"
    echo "- Grant: Click 'Grant' in login modal"
    echo "- Claire: Click 'Claire' in login modal"
    echo "- Brad: Click 'Brad' in login modal"
    echo "- Kyana: Click 'Kyana' in login modal"
    echo "- Adrianna: Click 'Adrianna' in login modal"
    echo "- Itzel: Click 'Itzel' in login modal"
    echo "- Cole: Click 'Cole' in login modal"
    echo "- Isi: Click 'Isi' in login modal"
else
    echo "❌ Build failed!"
    echo "Check the error messages above and fix any issues."
    exit 1
fi
