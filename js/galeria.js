// galeria.js — Galería de trabajos por constructor
// Maneja apertura de modal, carga de imágenes, lightbox, likes y eliminación.
(function () {

    const STORAGE_PREFIX = 'mom_galeria_';

    // Obtiene las fotos de galería para un constructor:
    // 1) Desde localStorage (mom_galeria_<id>)
    // 2) Desde el objeto del constructor (galeria property, para user-created)
    function obtenerGaleria(id) {
        var desdeLocal = [];
        try { desdeLocal = JSON.parse(localStorage.getItem(STORAGE_PREFIX + id) || '[]'); } catch {}
        if (desdeLocal.length > 0) return desdeLocal;
        if (typeof todosLosConstructores !== 'undefined') {
            var c = todosLosConstructores.find(function(x) { return x.id === id; });
            if (c && c.galeria && c.galeria.length > 0) return c.galeria;
        }
        return [];
    }

    // Guarda las fotos en localStorage y, si el constructor pertenece a un usuario,
    // también actualiza el objeto en mom_constructores_usuario.
    function guardarGaleria(id, fotos) {
        localStorage.setItem(STORAGE_PREFIX + id, JSON.stringify(fotos));
        if (typeof todosLosConstructores !== 'undefined') {
            var c = todosLosConstructores.find(function(x) { return x.id === id; });
            if (c && c.userId) {
                c.galeria = fotos;
                var lista = [];
                try { lista = JSON.parse(localStorage.getItem('mom_constructores_usuario') || '[]'); } catch {}
                for (var i = 0; i < lista.length; i++) {
                    if (lista[i].id === id) { lista[i].galeria = fotos; break; }
                }
                localStorage.setItem('mom_constructores_usuario', JSON.stringify(lista));
            }
        }
    }

    
    // Semillas precargadas para la galería de cada constructor
    var SEMILLAS_GALERIA = {
        "1": [
            { "src": "assets/images/construccion.jpg", "caption": "Construcción de vivienda" },
            { "src": "assets/images/cieloRaso.jpg", "caption": "Instalación de cielo raso" },
            { "src": "assets/images/fontaneria.jpg", "caption": "Trabajo de fontanería" }
        ],
        "2": [
            { "src": "assets/images/tableroElectrico.jpeg", "caption": "Tablero eléctrico residencial" },
            { "src": "assets/images/breaker.jpeg", "caption": "Instalación de breakers" },
            { "src": "assets/images/cajaElectrica.jpeg", "caption": "Caja eléctrica general" }
        ],
        "3": [
            { "src": "assets/images/perlinSoldado.jpeg", "caption": "Soldadura de perlín en techo" },
            { "src": "assets/images/techoSoldado3.jpeg", "caption": "Estructura de techo soldada" },
            { "src": "assets/images/verjas.jpeg", "caption": "Fabricación de verjas metálicas" }
        ],
        "4": [
            { "src": "assets/images/cespedSintetico.jpeg", "caption": "Instalación de césped sintético" },
            { "src": "assets/images/sistemaRiego.jpg", "caption": "Sistema de riego automático" },
            { "src": "assets/images/diseñoJardin.jpg", "caption": "Diseño de jardín residencial" }
        ],
        "5": [
            { "src": "assets/images/mamposteria.jpg", "caption": "Trabajo de mampostería" },
            { "src": "assets/images/repelloFino.jpg", "caption": "Repello fino de pared" },
            { "src": "assets/images/pegandoCeramica.jpg", "caption": "Colocación de cerámica" }
        ],
        "6": [
            { "src": "assets/images/tuberia.jpg", "caption": "Instalación de tubería" },
            { "src": "assets/images/tubosPvc.jpeg", "caption": "Tubería PVC para agua potable" },
            { "src": "assets/images/alcantarillado.jpg", "caption": "Sistema de alcantarillado" }
        ],
        "7": [
            { "src": "assets/images/esqueleto.jpg", "caption": "Estructura de madera para techo" },
            { "src": "assets/images/techoPuesto.jpg", "caption": "Techado completo" },
            { "src": "assets/images/agregacionTecho.jpg", "caption": "Agregación de techo" }
        ],
        "8": [
            { "src": "assets/images/pintandoPared.jpg", "caption": "Pintura de pared interior" },
            { "src": "assets/images/acabadoCieloRaso.jpg", "caption": "Acabado de cielo raso" },
            { "src": "assets/images/liso.jpg", "caption": "Pared con acabado liso" }
        ],
        "9": [
            { "src": "assets/images/electricidad2.jpeg", "caption": "Instalación eléctrica general" },
            { "src": "assets/images/centroDeCarga.jpeg", "caption": "Centro de carga eléctrica" },
            { "src": "assets/images/conexiones.jpeg", "caption": "Conexiones eléctricas" }
        ],
        "10": [
            { "src": "assets/images/diseñoJardin.jpg", "caption": "Diseño paisajista" },
            { "src": "assets/images/cespedSintetico.jpeg", "caption": "Colocación de césped" },
            { "src": "assets/images/armada.jpg", "caption": "Estructura para jardín" }
        ]
    };

    // Versión de las semillas: al incrementar, fuerza re-siembra y limpia datos corruptos viejos
    var SEMILLAS_VERSION = 2;
    var SEMILLAS_VERSION_KEY = 'mom_galeria_semillas_v';

    function cargarSemillasGaleria() {
        var versionGuardada = 0;
        try { versionGuardada = parseInt(localStorage.getItem(SEMILLAS_VERSION_KEY) || '0', 10); } catch {}
        if (versionGuardada < SEMILLAS_VERSION) {
            // Limpia solo las galerías de constructores predefinidos (ids 1-10) para
            // eliminar datos corruptos por mojibake de versiones anteriores; respeta galerías de usuarios
            Object.keys(SEMILLAS_GALERIA).forEach(function (id) {
                localStorage.removeItem(STORAGE_PREFIX + id);
            });
            localStorage.setItem(SEMILLAS_VERSION_KEY, String(SEMILLAS_VERSION));
        }
        // Siembra desde el objeto embebido solo donde localStorage está vacío
        Object.keys(SEMILLAS_GALERIA).forEach(function (id) {
            var idNum = parseInt(id, 10);
            var fotos = SEMILLAS_GALERIA[id];
            if (!fotos || fotos.length === 0) return;
            if (obtenerGaleria(idNum).length === 0) guardarGaleria(idNum, fotos);
        });
    }
    document.addEventListener('DOMContentLoaded', cargarSemillasGaleria);

    // Obtiene la sesión actual desde localStorage
    function obtenerSesion() {
        try { return JSON.parse(localStorage.getItem('mom_sesion') || 'null'); } catch { return null; }
    }

    // Verifica si el constructor actual es el dueño (para mostrar botón de subir/eliminar)
    function esConstructorDueno(constructorId) {
        var sesion = obtenerSesion();
        if (!sesion || sesion.rol !== 'constructor') return false;
        if (typeof todosLosConstructores === 'undefined') return false;
        var c = todosLosConstructores.find(function(x) { return x.id === constructorId; });
        if (!c) return false;
        return (c.userId && c.userId === sesion.id) || c.nombre === sesion.nombre;
    }

    function crearModal() {
        if (document.getElementById('galeriaModal')) return;
        var overlay = document.createElement('div');
        overlay.id = 'galeriaModal';
        overlay.className = 'modal-overlay';
        overlay.style.zIndex = '2500';
        overlay.innerHTML = '<div class="modal-box galeria-modal-box">'
            + '<button class="modal-close" id="galeriaModalClose">&times;</button>'
            + '<h3 id="galeriaTitulo" class="galeria-titulo">Galer\u00eda de trabajos</h3>'
            + '<p id="galeriaSubtitulo" class="galeria-subtitulo"></p>'
            + '<div id="galeriaCarousel" class="galeria-carousel" style="display:none;">'
            +   '<button id="carouselPrev" class="galeria-carousel-btn">&lsaquo;</button>'
            +   '<div id="carouselTrack" class="galeria-carousel-track"></div>'
            +   '<button id="carouselNext" class="galeria-carousel-btn">&rsaquo;</button>'
            + '</div>'
            + '<p id="carouselCounter" class="galeria-carousel-counter" style="display:none;"></p>'
            + '<div id="galeriaUploadZona" class="galeria-upload-zona">'
            +   '<label id="galeriaUploadLabel" class="galeria-upload-label">'
            +     '<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#c0392b" stroke-width="1.8"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>'
            +     '<span class="galeria-upload-label-text">Subir fotos de trabajos</span>'
            +     '<span class="galeria-upload-label-hint">JPG, PNG o WebP \u00b7 Se comprimen autom\u00e1ticamente</span>'
            +     '<input id="galeriaFileInput" type="file" accept="image/*" multiple style="display:none;">'
            +   '</label>'
            +   '<div id="galeriaNombreForm" class="galeria-nombre-form" style="display:none;">'
            +     '<p id="galeriaNombreArchivos" class="galeria-nombre-archivos"></p>'
            +     '<input id="galeriaTituloInput" type="text" placeholder="Nombre del trabajo (opcional)" maxlength="60" class="galeria-upload-input">'
            +     '<div class="galeria-nombre-btns">'
            +       '<button id="galeriaBtnSinNombre" type="button" class="galeria-btn-sinnombre">Sin nombre</button>'
            +       '<button id="galeriaBtnConNombre" type="button" class="galeria-btn-konnombre">Guardar con nombre</button>'
            +     '</div>'
            +   '</div>'
            +   '<p id="galeriaUploadError" class="galeria-upload-error"></p>'
            + '</div>'
            + '<p id="galeriaVacia" class="galeria-vacia">A\u00fan no hay fotos en esta galer\u00eda.</p>'
            + '<div id="galeriaLightbox" class="galeria-lightbox">'
            +   '<button id="galeriaLightboxPrev" class="galeria-carousel-btn" style="position:absolute;left:20px;top:50%;transform:translateY(-50%);">&lsaquo;</button>'
            +   '<button id="galeriaLightboxClose" class="galeria-lightbox-close">&times;</button>'
            +   '<img id="galeriaLightboxImg" src="" alt="" class="galeria-lightbox-img">'
            +   '<p id="galeriaLightboxCaption" class="galeria-lightbox-caption"></p>'
            +   '<p id="galeriaLightboxCounter" class="galeria-carousel-counter" style="color:#ccc;"></p>'
            +   '<button id="galeriaLightboxNext" class="galeria-carousel-btn" style="position:absolute;right:20px;top:50%;transform:translateY(-50%);">&rsaquo;</button>'
            + '</div>'
            + '</div>';
        document.body.appendChild(overlay);
        overlay.addEventListener('click', function (e) { if (e.target === overlay) cerrarModal(); });
        document.getElementById('galeriaModalClose').addEventListener('click', cerrarModal);
        document.getElementById('galeriaLightboxClose').addEventListener('click', function () {
            document.getElementById('galeriaLightbox').classList.remove('open');
        });
        document.getElementById('galeriaLightbox').addEventListener('click', function (e) {
            if (e.target === this) this.classList.remove('open');
        });
        document.getElementById('galeriaFileInput').addEventListener('change', mostrarFormNombre);

        document.getElementById('galeriaBtnSinNombre').addEventListener('click', function () {
            subirFotos('');
        });

        document.getElementById('galeriaBtnConNombre').addEventListener('click', function () {
            var nombre = document.getElementById('galeriaTituloInput').value.trim();
            subirFotos(nombre);
        });

        // Carousel navigation
        document.getElementById('carouselPrev').addEventListener('click', function () {
            var track = document.getElementById('carouselTrack');
            track.scrollBy({ left: -260, behavior: 'smooth' });
        });
        document.getElementById('carouselNext').addEventListener('click', function () {
            var track = document.getElementById('carouselTrack');
            track.scrollBy({ left: 260, behavior: 'smooth' });
        });

        // Touch swipe for carousel
        var carouselEl = document.getElementById('galeriaCarousel');
        var touchStartX = 0;
        carouselEl.addEventListener('touchstart', function (e) {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        carouselEl.addEventListener('touchend', function (e) {
            var diff = touchStartX - e.changedTouches[0].screenX;
            if (Math.abs(diff) < 40) return;
            var track = document.getElementById('carouselTrack');
            track.scrollBy({ left: diff > 0 ? 260 : -260, behavior: 'smooth' });
        }, { passive: true });

        // Lightbox navigation
        document.getElementById('galeriaLightboxPrev').addEventListener('click', function (e) {
            e.stopPropagation();
            if (fotosActuales.length < 2) return;
            lightboxIdx = (lightboxIdx - 1 + fotosActuales.length) % fotosActuales.length;
            actualizarLightbox();
        });
        document.getElementById('galeriaLightboxNext').addEventListener('click', function (e) {
            e.stopPropagation();
            if (fotosActuales.length < 2) return;
            lightboxIdx = (lightboxIdx + 1) % fotosActuales.length;
            actualizarLightbox();
        });

        // Keyboard navigation for lightbox
        document.addEventListener('keydown', function (e) {
            var lb = document.getElementById('galeriaLightbox');
            if (!lb || !lb.classList.contains('open')) return;
            if (e.key === 'ArrowLeft') {
                lightboxIdx = (lightboxIdx - 1 + fotosActuales.length) % fotosActuales.length;
                actualizarLightbox();
            } else if (e.key === 'ArrowRight') {
                lightboxIdx = (lightboxIdx + 1) % fotosActuales.length;
                actualizarLightbox();
            } else if (e.key === 'Escape') {
                lb.classList.remove('open');
            }
        });

        // Touch swipe for lightbox
        var lightboxEl = document.getElementById('galeriaLightbox');
        var lbTouchStart = 0;
        lightboxEl.addEventListener('touchstart', function (e) {
            lbTouchStart = e.changedTouches[0].screenX;
        }, { passive: true });
        lightboxEl.addEventListener('touchend', function (e) {
            var diff = lbTouchStart - e.changedTouches[0].screenX;
            if (Math.abs(diff) < 40) return;
            if (diff > 0) {
                lightboxIdx = (lightboxIdx + 1) % fotosActuales.length;
            } else {
                lightboxIdx = (lightboxIdx - 1 + fotosActuales.length) % fotosActuales.length;
            }
            actualizarLightbox();
        }, { passive: true });
    }

    var idActivo = null;
    var fotosActuales = [];
    var lightboxIdx = 0;

    function abrirGaleriaModal(constructorId, nombre) {
        crearModal();
        idActivo = constructorId;
        document.getElementById('galeriaTitulo').textContent = 'Galer\u00eda de trabajos';
        document.getElementById('galeriaSubtitulo').textContent = nombre || '';
        document.getElementById('galeriaUploadError').style.display = 'none';
        document.getElementById('galeriaUploadZona').style.display = esConstructorDueno(constructorId) ? 'block' : 'none';
        renderGrid(constructorId);
        document.getElementById('galeriaModal').classList.add('open');
    }

    function cerrarModal() {
        var m = document.getElementById('galeriaModal');
        if (m) m.classList.remove('open');
        idActivo = null;
    }

    function renderGrid(constructorId) {
        var fotos = obtenerGaleria(constructorId);
        fotosActuales = fotos;
        var carousel = document.getElementById('galeriaCarousel');
        var track = document.getElementById('carouselTrack');
        var counter = document.getElementById('carouselCounter');
        var vacia = document.getElementById('galeriaVacia');
        var esDueno = esConstructorDueno(constructorId);

        if (fotos.length === 0) {
            carousel.style.display = 'none';
            counter.style.display = 'none';
            vacia.style.display = 'block';
            return;
        }

        vacia.style.display = 'none';
        carousel.style.display = 'flex';
        counter.style.display = 'block';
        track.innerHTML = '';

        fotos.forEach(function (foto, idx) {
            var slide = document.createElement('div');
            slide.className = 'galeria-carousel-slide';

            var img = document.createElement('img');
            img.src = foto.src;
            img.alt = foto.caption || '';
            img.loading = 'lazy';
            img.addEventListener('click', function () {
                lightboxIdx = idx;
                abrirLightbox(foto.src, foto.caption);
            });
            slide.appendChild(img);

            if (esDueno) {
                var btnDel = document.createElement('button');
                btnDel.className = 'galeria-delete-btn';
                btnDel.innerHTML = '&times;';
                (function (i) {
                    btnDel.addEventListener('click', function (e) {
                        e.stopPropagation();
                        showConfirm('\u00bfEliminar esta foto de la galer\u00eda?', function () {
                            var f = obtenerGaleria(constructorId);
                            f.splice(i, 1);
                            guardarGaleria(constructorId, f);
                            renderGrid(constructorId);
                        });
                    });
                })(idx);
                slide.appendChild(btnDel);
            }

            if (foto.caption) {
                var cap = document.createElement('p');
                cap.textContent = foto.caption;
                cap.className = 'galeria-caption';
                slide.appendChild(cap);
            }

            track.appendChild(slide);
        });

        track.scrollLeft = 0;
        counter.textContent = fotos.length + ' foto' + (fotos.length !== 1 ? 's' : '');
    }

    function actualizarLightbox() {
        var foto = fotosActuales[lightboxIdx];
        if (!foto) return;
        document.getElementById('galeriaLightboxImg').src = foto.src;
        document.getElementById('galeriaLightboxCaption').textContent = foto.caption || '';
        var counterLb = document.getElementById('galeriaLightboxCounter');
        if (counterLb) counterLb.textContent = (lightboxIdx + 1) + ' / ' + fotosActuales.length;
    }

    function abrirLightbox(src, caption) {
        document.getElementById('galeriaLightboxImg').src = src;
        document.getElementById('galeriaLightboxCaption').textContent = caption || '';
        var counterLb = document.getElementById('galeriaLightboxCounter');
        if (counterLb) counterLb.textContent = (lightboxIdx + 1) + ' / ' + fotosActuales.length;
        var lb = document.getElementById('galeriaLightbox');
        lb.classList.add('open');
    }

    var archivosPendientes = [];

    function mostrarFormNombre(e) {
        var archivos = Array.from(e.target.files);
        if (!archivos.length) return;
        archivosPendientes = archivos;
        var form = document.getElementById('galeriaNombreForm');
        var label = document.getElementById('galeriaUploadLabel');
        var nombreArchivos = document.getElementById('galeriaNombreArchivos');
        var tituloInput = document.getElementById('galeriaTituloInput');
        tituloInput.value = '';
        nombreArchivos.textContent = archivos.length === 1
            ? '1 archivo seleccionado'
            : archivos.length + ' archivos seleccionados';
        label.style.display = 'none';
        form.style.display = 'block';
        document.getElementById('galeriaUploadError').style.display = 'none';
    }

    function subirFotos(nombre) {
        var archivos = archivosPendientes;
        if (!archivos.length) return;
        var errorEl = document.getElementById('galeriaUploadError');
        errorEl.style.display = 'none';
        var procesados = 0, errores = [];

        archivos.forEach(function (archivo) {
            if (!archivo.type.startsWith('image/')) {
                errores.push('"' + archivo.name + '" no es imagen.');
                if (++procesados === archivos.length) finalizar(errores);
                return;
            }
            comprimirImagen(archivo, 1200, 0.85).then(function (dataUrl) {
                try {
                    var fotos = obtenerGaleria(idActivo);
                    fotos.push({ src: dataUrl, caption: nombre, fecha: new Date().toLocaleDateString('es-CR') });
                    guardarGaleria(idActivo, fotos);
                } catch (err) {
                    if (err.name === 'QuotaExceededError' || err.code === 22) {
                        errores.push('Sin espacio. Elimina fotos anteriores para subir nuevas.');
                    } else {
                        errores.push('Error guardando "' + archivo.name + '".');
                    }
                }
                if (++procesados === archivos.length) finalizar(errores);
            }).catch(function () {
                errores.push('Error procesando "' + archivo.name + '".');
                if (++procesados === archivos.length) finalizar(errores);
            });
        });
        archivosPendientes = [];
    }

    function comprimirImagen(archivo, maxAncho, calidad) {
        return new Promise(function (resolve, reject) {
            var reader = new FileReader();
            reader.onload = function (ev) {
                var img = new Image();
                img.onload = function () {
                    var ancho = img.width;
                    var alto = img.height;
                    if (ancho > maxAncho) {
                        alto = Math.round(alto * maxAncho / ancho);
                        ancho = maxAncho;
                    }
                    var canvas = document.createElement('canvas');
                    canvas.width = ancho;
                    canvas.height = alto;
                    canvas.getContext('2d').drawImage(img, 0, 0, ancho, alto);
                    resolve(canvas.toDataURL('image/jpeg', calidad));
                };
                img.onerror = reject;
                img.src = ev.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(archivo);
        });
    }

    function finalizar(errores) {
        renderGrid(idActivo);
        var form = document.getElementById('galeriaNombreForm');
        var label = document.getElementById('galeriaUploadLabel');
        var fileInput = document.getElementById('galeriaFileInput');
        if (form) form.style.display = 'none';
        if (label) label.style.display = '';
        if (fileInput) fileInput.value = '';
        if (errores.length) {
            var el = document.getElementById('galeriaUploadError');
            el.textContent = errores.join(' \u00b7 ');
            el.style.display = 'block';
        }
    }

    // Delegacion de eventos: captura clics en .btn-galeria aunque sean dinamicos
    document.addEventListener('click', function (e) {
        var btn = e.target.closest('.btn-galeria');
        if (!btn) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        var id = parseInt(btn.dataset.id);
        var nombre = btn.dataset.nombre || '';
        if (!id) return;
        abrirGaleriaModal(id, nombre);
    });

    document.addEventListener('DOMContentLoaded', crearModal);
    window.abrirGaleriaModal = abrirGaleriaModal;

})();
