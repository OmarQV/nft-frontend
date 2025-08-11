/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
        colors: {
            primary: '#6366f1', // Azul-morado
            secondary: '#8b5cf6', // Morado
            accent: '#3b82f6', // Azul
        }
        },
    },
    plugins: [require("daisyui")],
    daisyui: {
        themes: [
        {
            mytheme: {
            "primary": "#6366f1",
            "secondary": "#8b5cf6", 
            "accent": "#3b82f6",
            "neutral": "#1f2937",
            "base-100": "#ffffff",
            "info": "#3abff8",
            "success": "#36d399",
            "warning": "#fbbd23",
            "error": "#f87272",
            },
        },
        "dark"
        ],
    },
}