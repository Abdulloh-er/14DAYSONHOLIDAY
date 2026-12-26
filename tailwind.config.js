export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F5F6F7',
        surface: '#FFFFFF',
        ink: '#171C24',
        muted: '#697586',
        line: '#E3E7EC',
        accent: '#4169E1',
        success: '#4F8A70',
        warning: '#B58A43',
        danger: '#C66D6D',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
