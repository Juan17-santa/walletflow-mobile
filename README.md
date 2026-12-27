<div align="center">
  <img src="assets/images/icon.png" alt="Icono de WalletFlow" width="112" />
  <h1>WalletFlow</h1>
  <p><strong>Tus finanzas, bajo control</strong></p>
  <p>
    <img alt="Versión 1.0.0" src="https://img.shields.io/badge/versión-1.0.0-00865E?style=flat-square" />
    <img alt="Android" src="https://img.shields.io/badge/Android-10283D?style=flat-square&amp;logo=android&amp;logoColor=3DDC84" />
    <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-061525?style=flat-square&amp;logo=expo&amp;logoColor=white" />
    <img alt="React Native 0.88" src="https://img.shields.io/badge/React%20Native-0.88-10283D?style=flat-square&amp;logo=react&amp;logoColor=61DAFB" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&amp;logo=typescript&amp;logoColor=white" />
  </p>
  <p>
    <a href="#descarga-para-android">Descarga</a> ·
    <a href="#funcionalidades">Funcionalidades</a> ·
    <a href="#arquitectura">Arquitectura</a> ·
    <a href="#desarrollo-local">Desarrollo local</a>
  </p>
</div>

WalletFlow es una aplicación de finanzas personales para Android que permite registrar ingresos y gastos, reservar dinero para metas de ahorro y consultar cuánto queda libre para gastar. Los datos se guardan en el dispositivo y puedes empezar sin crear una cuenta.

## Descarga para Android

> [!IMPORTANT]
> **WalletFlow v1.0.0 · Publicación pendiente**
>
> El APK estará disponible cuando se publique el primer lanzamiento en GitHub. Hasta entonces, el enlace puede devolver un error 404.
>
> **[Descargar WalletFlow para Android (.apk)](https://github.com/Juan17-santa/walletflow-mobile/releases/latest/download/walletflow.apk)** · [Ver lanzamientos](https://github.com/Juan17-santa/walletflow-mobile/releases)

## Funcionalidades

| Sección | Qué puedes hacer |
| --- | --- |
| **Inicio** | Consultar el saldo total, el dinero reservado, el saldo libre, los ingresos y gastos del mes y los cinco movimientos más recientes. |
| **Movimientos** | Registrar, editar y eliminar ingresos y gastos en pesos colombianos (COP). Filtrar por mes o tipo y consultar el historial agrupado por fecha. |
| **Metas** | Definir un objetivo, un color y una fecha límite opcional. Registrar aportes y retiros, revisar el historial y seguir el progreso de cada meta. |
| **Estadísticas** | Comparar ingresos y gastos por semana, mes o año y explorar la distribución de gastos por categoría mediante una gráfica de dona. |
| **Ajustes** | Editar el nombre, elegir el tema claro u oscuro, gestionar categorías y restablecer la aplicación con un código de confirmación. |

### Cómo se calcula el saldo libre

El **saldo total** es la diferencia entre los ingresos y los gastos acumulados. Para obtener el **saldo libre**, WalletFlow descuenta el dinero reservado en todas las metas.

Por ejemplo, con un saldo total de **$ 500.000** y **$ 120.000** reservados, quedan **$ 380.000** libres. Aportar a una meta o retirar dinero de ella cambia la reserva sin generar ingresos ni gastos. Una meta completada mantiene su reserva hasta que retires el dinero o elimines la meta.

### Categorías e historial

El catálogo incluye **100 categorías predefinidas**, con 13 activas inicialmente. Desactivar una categoría la oculta al registrar movimientos nuevos. Los movimientos anteriores conservan su categoría y siguen contando en las estadísticas.

## Tecnologías

| Tecnología | Uso en WalletFlow |
| --- | --- |
| Expo SDK 58 y React Native 0.88 | Interfaz móvil y entorno de desarrollo. |
| React 19 y TypeScript | Componentes, modelos de datos y comprobación de tipos. |
| Expo Router | Navegación por archivos, pestañas y pantallas secundarias. |
| Zustand | Estado reactivo del perfil, los movimientos, las metas y las preferencias. |
| AsyncStorage | Persistencia local entre sesiones. |
| React Native SVG y Lucide React Native | Gráfica de dona e iconografía. |
| ESLint | Análisis estático del código. |

## Arquitectura

Las rutas viven en `src/app/`. Cada módulo de `src/features/` reúne la interfaz y la lógica de su dominio. En movimientos y metas, `model.ts` define las reglas, `store.ts` gestiona el estado y `storage.ts` se encarga de leer y guardar los registros.

```text
walletflow-mobile/
├── assets/images/          Iconos, splash e imagen de bienvenida
├── src/
│   ├── app/
│   │   ├── _layout.tsx     Navegación raíz y carga de preferencias
│   │   ├── index.tsx       Bienvenida e ingreso
│   │   ├── categories.tsx  Gestión de categorías
│   │   └── (tabs)/         Navegación principal
│   ├── features/
│   │   ├── categories/     Activación y desactivación de categorías
│   │   ├── dashboard/      Resumen financiero
│   │   ├── goals/          Metas e historial de aportes y retiros
│   │   ├── profile/        Perfil local
│   │   ├── settings/       Preferencias y restablecimiento
│   │   ├── statistics/     Agrupaciones, cálculos y gráficas
│   │   └── transactions/   Movimientos, catálogo y componentes compartidos
│   └── theme/              Paletas, espaciado y estilos por tema
├── app.json                Configuración de Expo
├── package.json            Dependencias y comandos
└── tsconfig.json           Configuración de TypeScript
```

El dashboard y las estadísticas calculan sus resultados a partir de los registros existentes. Al editar un movimiento, los totales y las gráficas se actualizan sin guardar copias adicionales de esos cálculos.

## Desarrollo local

### Requisitos

- Git, npm y una versión LTS de Node.js compatible con Expo SDK 58.
- Para probar en un teléfono Android, una versión de Expo Go compatible con el SDK del proyecto.

### Instalación

```bash
git clone https://github.com/Juan17-santa/walletflow-mobile.git
cd walletflow-mobile
npm ci
```

### Ejecución

```bash
npm start
```

Con el equipo y el teléfono conectados a la misma red, abre Expo Go en Android y escanea el código QR que aparece en la terminal.

| Comando | Acción |
| --- | --- |
| `npm run android` | Inicia Expo y abre el proyecto en un dispositivo Android conectado o un emulador configurado. |
| `npm run web` | Inicia la versión web para desarrollo local. |
| `npx expo start --clear` | Inicia el servidor de desarrollo y limpia la caché de Metro. |

### Validación

Desde la raíz del proyecto, ejecuta estas comprobaciones antes de integrar cambios.

```bash
npx expo lint
npx tsc --noEmit
```

La primera revisa las reglas de ESLint. La segunda comprueba los tipos sin generar archivos JavaScript.

## Almacenamiento local y privacidad

WalletFlow v1.0.0 funciona sin conexión a internet para sus 
funcionalidades principales y no requiere crear una cuenta.
Toda la información financiera, el perfil y las preferencias
se almacenan localmente en el dispositivo mediante AsyncStorage.

### Alcance de la primera versión

- Sin registro ni autenticación de usuarios.
- Sin almacenamiento en servidores externos.
- Sin sincronización entre dispositivos.
- Sin integración con entidades bancarias.
- Sin exportación ni importación de datos.
- Sin copias de seguridad propias de la aplicación.

> [!WARNING]
> Si cambias de dispositivo, desinstalas WalletFlow o eliminas
> sus datos, podrías perder toda tu información.
> WalletFlow no dispone de un mecanismo propio para recuperar
> o transferir el historial a otro dispositivo.

### Datos almacenados

| Clave | Contenido |
| --- | --- |
| `@walletflow/name` | Nombre utilizado en el saludo. |
| `@walletflow/transactions` | Historial de ingresos y gastos. |
| `@walletflow/goals` | Metas de ahorro, aportes y retiros. |
| `@walletflow/preferences` | Tema y categorías activas. |

AsyncStorage no proporciona cifrado por sí mismo. Se recomienda
no almacenar contraseñas, números de tarjetas ni credenciales
bancarias en las descripciones de los movimientos.

### Restablecimiento de la aplicación

Desde **Ajustes → Zona de peligro → Restablecer aplicación**
puedes eliminar toda la información local de WalletFlow mediante
un código de confirmación.

La sincronización entre dispositivos y las opciones de respaldo
podrán evaluarse para futuras versiones.

WalletFlow utiliza AsyncStorage para conservar cuatro conjuntos de datos en el dispositivo.

| Clave | Contenido |
| --- | --- |
| `@walletflow/name` | Nombre utilizado en el saludo. |
| `@walletflow/transactions` | Ingresos y gastos con sus montos, fechas, categorías y descripciones. |
| `@walletflow/goals` | Metas e historial de aportes y retiros. |
| `@walletflow/preferences` | Tema y categorías activas. |

WalletFlow v1.0.0 funciona sin conexión a internet y no requiere
crear una cuenta. Toda la información financiera y las preferencias
se almacenan localmente en el dispositivo.

Esta primera versión no incluye:
- Registro ni autenticación de usuarios.
- Almacenamiento en servidores.
- Sincronización entre dispositivos.
- Exportación o importación de datos.
- Copias de seguridad propias de la aplicación.

> [!WARNING]
> Si cambias de dispositivo, desinstalas WalletFlow o eliminas sus
> datos, no podrás recuperar el historial mediante la aplicación.
> Una nueva instalación comenzará desde cero.

La sincronización y las opciones de respaldo podrán evaluarse
para futuras versiones.

En **Ajustes → Zona de peligro → Restablecer aplicación** puedes eliminar los datos locales de WalletFlow. La aplicación solicita un código de confirmación antes de borrar sus cuatro claves. Si desinstalas la aplicación o borras sus datos desde Android, podrías perder el historial.

## Flujo de trabajo con Git

| Rama | Propósito |
| --- | --- |
| `main` | Versiones estables destinadas a publicación. |
| `develop` | Desarrollo e integración de funcionalidades y correcciones. |

Los cambios se trabajan en `develop`. Antes de incorporarlos a `main`, se revisan con ESLint y TypeScript y se prueban manualmente en Android. El primer lanzamiento público está previsto como `v1.0.0`.

## Autor

**[Juan17-santa](https://github.com/Juan17-santa)** · [Repositorio de WalletFlow](https://github.com/Juan17-santa/walletflow-mobile)
