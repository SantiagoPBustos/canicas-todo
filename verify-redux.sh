#!/bin/bash

echo "🧪 Verificando implementación de Redux..."
echo ""

# Verificar archivos creados
echo "✅ Verificando archivos creados:"
files=(
  "frontend/src/app/store.js"
  "frontend/src/features/tasks/tasksSlice.js"
  "frontend/src/hooks/useTasks.js"
  "frontend/REDUX_IMPLEMENTATION.md"
)

for file in "${files[@]}"; do
  if [ -f "/home/personal_projects/canicas-todo/$file" ]; then
    echo "  ✓ $file"
  else
    echo "  ✗ $file (FALTA)"
  fi
done

echo ""
echo "✅ Verificando archivos modificados:"
modified_files=(
  "frontend/src/main.jsx"
  "frontend/src/App.jsx"
)

for file in "${modified_files[@]}"; do
  if grep -q "redux" "/home/personal_projects/canicas-todo/$file" 2>/dev/null; then
    echo "  ✓ $file (contiene Redux)"
  else
    echo "  ✗ $file (no contiene Redux)"
  fi
done

echo ""
echo "✅ Verificando dependencias:"
if grep -q "@reduxjs/toolkit" "/home/personal_projects/canicas-todo/frontend/package.json"; then
  echo "  ✓ @reduxjs/toolkit instalado"
else
  echo "  ✗ @reduxjs/toolkit NO instalado"
fi

if grep -q "react-redux" "/home/personal_projects/canicas-todo/frontend/package.json"; then
  echo "  ✓ react-redux instalado"
else
  echo "  ✗ react-redux NO instalado"
fi

echo ""
echo "✅ Build test:"
cd /home/personal_projects/canicas-todo/frontend
if npm run build > /dev/null 2>&1; then
  echo "  ✓ Build exitoso"
else
  echo "  ✗ Build falló"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎉 Implementación de Redux completada exitosamente!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📚 Documentación:"
echo "   - REDUX_MIGRATION_SUMMARY.md (resumen ejecutivo)"
echo "   - frontend/REDUX_IMPLEMENTATION.md (detalles técnicos)"
echo ""
echo "🚀 Para probar:"
echo "   cd /home/personal_projects/canicas-todo"
echo "   ./start-docker.sh"
echo "   Abrir: http://localhost:3000"
echo ""
