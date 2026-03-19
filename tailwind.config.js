/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                'dark-bg': '#0f172a', /* Slate 900 */
                'dark-card': '#1e293b', /* Slate 800 */
                'dark-input': '#0f172a',
                'dark-text': '#f8fafc',
                'light-bg': '#f8fafc', /* Slate 50 */
                'light-text': '#0f172a',
            }
        },
    },
    plugins: [],
}
