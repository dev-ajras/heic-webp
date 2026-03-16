# HEIC to WebP Converter

Conversor de imágenes HEIC a WebP que funciona 100% en el navegador. Sin servidores, sin subir archivos a ningún lado.

## Funcionalidades

- Drag & drop de archivos HEIC
- Conversión a WebP con control de calidad
- Preview de la imagen convertida
- Descarga directa del archivo WebP
- Soporte para múltiples archivos

## Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4
- heic2any

## Instalación

```bash
npm install
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

## Nota

Si un archivo HEIC usa un codec no soportado por `heic2any`, la app intenta decodificarlo nativamente con el navegador. Safari en macOS soporta HEIC de forma nativa.
