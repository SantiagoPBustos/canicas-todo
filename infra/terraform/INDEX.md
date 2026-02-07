# 📑 Índice de Documentación - CI/CD AWS

## 🚀 Inicio Rápido

**¿Primera vez aquí? Empieza por estos archivos en orden:**

1. **[RESUMEN.md](RESUMEN.md)** ⭐ - Resumen ejecutivo de todo el proyecto
2. **[QUICKSTART.md](QUICKSTART.md)** ⚡ - Guía de inicio en 10 minutos
3. **[README.md](README.md)** 📖 - Documentación completa

## 📚 Documentación

### Guías Principales

| Archivo | Descripción | Cuándo usarlo |
|---------|-------------|---------------|
| **[RESUMEN.md](RESUMEN.md)** | Resumen ejecutivo completo | Para entender qué se creó y costos |
| **[QUICKSTART.md](QUICKSTART.md)** | Guía paso a paso | Para desplegar rápidamente |
| **[README.md](README.md)** | Documentación completa | Para referencia detallada |
| **[ESTRUCTURA.md](ESTRUCTURA.md)** | Estructura del proyecto | Para entender la arquitectura |
| **[BUILDSPEC_EXAMPLES.md](BUILDSPEC_EXAMPLES.md)** | Ejemplos de buildspec | Para configurar builds |

### Scripts y Herramientas

| Archivo | Descripción | Uso |
|---------|-------------|-----|
| **[validate.sh](validate.sh)** | Script de validación | `./validate.sh` antes de deploy |
| **[terraform.tfvars.example](terraform.tfvars.example)** | Ejemplo de variables | `cp terraform.tfvars.example terraform.tfvars` |

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                    INFRAESTRUCTURA CI/CD                    │
└─────────────────────────────────────────────────────────────┘

┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  CodeCommit  │────▶│ CodePipeline │────▶│  CodeBuild   │
│  (Backend +  │     │  (1 pipeline │     │  (Backend +  │
│   Frontend)  │     │   2 stages)  │     │   Frontend)  │
└──────────────┘     └──────────────┘     └──────────────┘
                            │
                            ▼
                     ┌──────────────┐
                     │      S3      │
                     │ (Artifacts + │
                     │   Frontend)  │
                     └──────────────┘
```

Ver [ESTRUCTURA.md](ESTRUCTURA.md) para detalles completos.

## 📁 Estructura de Archivos

```
cicd/
├── 📖 Documentación
│   ├── INDEX.md                    ← Estás aquí
│   ├── RESUMEN.md                  ← Empieza aquí
│   ├── QUICKSTART.md               ← Guía rápida
│   ├── README.md                   ← Documentación completa
│   ├── ESTRUCTURA.md               ← Arquitectura detallada
│   └── BUILDSPEC_EXAMPLES.md       ← Ejemplos de buildspec
│
├── 🔧 Configuración Terraform
│   ├── backend.tf                  ← Backend S3
│   ├── providers.tf                ← Provider AWS
│   ├── variables.tf                ← Variables de entrada
│   ├── locals.tf                   ← Configuración local
│   ├── data.tf                     ← Data sources
│   ├── main.tf                     ← Módulos principales
│   └── outputs.tf                  ← Outputs
│
├── 📝 Archivos de Ejemplo
│   ├── terraform.tfvars.example    ← Ejemplo de variables
│   └── .gitignore                  ← Git ignore
│
├── 🛠️ Scripts
│   └── validate.sh                 ← Script de validación
│
└── 📦 Módulos
    ├── codecommit/                 ← Repositorios Git
    ├── s3/                         ← Buckets S3
    ├── codebuild/                  ← Proyectos de build
    ├── codepipeline/               ← Pipeline CI/CD
    └── sns/                        ← Notificaciones
```

## 🎯 Casos de Uso

### Quiero desplegar la infraestructura

1. Lee [QUICKSTART.md](QUICKSTART.md)
2. Ejecuta `./validate.sh`
3. Ejecuta `terraform apply`

### Quiero entender la arquitectura

1. Lee [ESTRUCTURA.md](ESTRUCTURA.md)
2. Revisa los diagramas
3. Explora los módulos en `modules/`

### Quiero configurar builds

1. Lee [BUILDSPEC_EXAMPLES.md](BUILDSPEC_EXAMPLES.md)
2. Elige el ejemplo para tu tecnología
3. Crea `buildspec.yml` en tu repo

### Quiero personalizar la configuración

1. Edita `terraform.tfvars`
2. Modifica `locals.tf` si necesitas más repos/builds
3. Ejecuta `terraform plan` para revisar cambios

### Tengo un problema

1. Revisa la sección "Troubleshooting" en [QUICKSTART.md](QUICKSTART.md)
2. Revisa la sección "Troubleshooting" en [README.md](README.md)
3. Verifica logs en CloudWatch

## 💰 Costos

| Período | Costo Estimado |
|---------|----------------|
| **Primer año (Free Tier)** | $0-2/mes |
| **Después del Free Tier** | $2-10/mes |

Ver [RESUMEN.md](RESUMEN.md) para desglose detallado.

## ✅ Checklist de Despliegue

- [ ] Leer [RESUMEN.md](RESUMEN.md)
- [ ] Crear bucket S3 para Terraform state
- [ ] Actualizar `backend.tf` con nombre del bucket
- [ ] Copiar `terraform.tfvars.example` a `terraform.tfvars`
- [ ] Editar `terraform.tfvars` con tus valores
- [ ] Ejecutar `./validate.sh`
- [ ] Ejecutar `terraform init`
- [ ] Ejecutar `terraform plan`
- [ ] Ejecutar `terraform apply`
- [ ] Configurar Git (instalar git-remote-codecommit)
- [ ] Clonar repositorios
- [ ] Agregar `buildspec.yml` en cada repo
- [ ] Push y verificar pipeline

## 🔗 Enlaces Rápidos

### Documentación AWS
- [CodeCommit](https://docs.aws.amazon.com/codecommit/)
- [CodeBuild](https://docs.aws.amazon.com/codebuild/)
- [CodePipeline](https://docs.aws.amazon.com/codepipeline/)
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)

### Herramientas
- [AWS CLI](https://aws.amazon.com/cli/)
- [Terraform](https://www.terraform.io/)
- [git-remote-codecommit](https://github.com/aws/git-remote-codecommit)

## 📊 Estadísticas del Proyecto

- **Archivos creados**: 30
- **Módulos**: 5
- **Recursos AWS**: ~35-40
- **Líneas de documentación**: ~1,500
- **Ejemplos de buildspec**: 8+

## 🎓 Mejores Prácticas

Este proyecto implementa:

✅ Modularidad y reutilización  
✅ Seguridad (IAM, encriptación, versionado)  
✅ Automatización (triggers, lifecycle)  
✅ Documentación completa  
✅ Costo-efectividad (free tier)  
✅ Código DRY (locals, for_each)  
✅ Tags consistentes  
✅ Outputs descriptivos  

## 🤝 Contribuir

Para mejorar este proyecto:

1. Revisa la estructura en [ESTRUCTURA.md](ESTRUCTURA.md)
2. Sigue las convenciones de código existentes
3. Actualiza la documentación relevante
4. Ejecuta `./validate.sh` antes de commit

## 📞 Soporte

¿Necesitas ayuda?

1. **Primero**: Revisa [QUICKSTART.md](QUICKSTART.md) - Troubleshooting
2. **Segundo**: Revisa [README.md](README.md) - Troubleshooting
3. **Tercero**: Verifica logs en CloudWatch
4. **Cuarto**: Revisa permisos IAM

## 🎉 ¡Listo para Empezar!

**Siguiente paso**: Lee [RESUMEN.md](RESUMEN.md) para entender qué se creó.

**Después**: Sigue [QUICKSTART.md](QUICKSTART.md) para desplegar en 10 minutos.

---

**Última actualización**: 2026-02-06  
**Versión**: 1.0.0  
**Terraform**: >= 1.0  
**AWS Provider**: ~> 5.0
