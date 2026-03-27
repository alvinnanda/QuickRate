import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function idnAreaDataPlugin() {
  return {
    name: 'idn-area-data-plugin',
    resolveId(id) {
      if (id === 'virtual:idn-area-data') {
        return '\0virtual:idn-area-data'
      }
    },
    async load(id) {
      if (id === '\0virtual:idn-area-data') {
        const { getProvinces, getRegencies, getDistricts } = await import('idn-area-data');
        const provinces = await getProvinces();
        const regencies = await getRegencies();
        const districts = await getDistricts();
        return `
          export const getProvinces = async () => ${JSON.stringify(provinces)};
          export const getRegencies = async () => ${JSON.stringify(regencies)};
          export const getDistricts = async () => ${JSON.stringify(districts)};
        `;
      }
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), idnAreaDataPlugin()],
})
