import { cpSync } from 'fs'

cpSync('src/public/js/lib', 'dist/public/js/lib', { recursive: true })
cpSync('src/public/fonts', 'dist/public/fonts', { recursive: true })
cpSync('src/public/images', 'dist/public/images', { recursive: true })
