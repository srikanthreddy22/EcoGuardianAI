/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#1B5E20",
                accent: "#00897B",
                sky: "#4FC3F7",
                surface: "rgba(255, 255, 255, 0.05)",
            },
            backgroundImage: {
                'eco-gradient': 'linear-gradient(to bottom right, #1B5E20, #00897B, #4FC3F7)',
            },
        },
    },
    plugins: [],
}
