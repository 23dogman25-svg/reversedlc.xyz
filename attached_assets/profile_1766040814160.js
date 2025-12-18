document.addEventListener('DOMContentLoaded', async () => {
    const headerActions = document.querySelector('.header-actions');
    const headerHighlight = headerActions ? headerActions.querySelector('.highlight') : null;
    let headerSkeleton = null;
    if (headerActions && headerHighlight) {
        headerSkeleton = document.createElement('div');
        headerSkeleton.className = 'profile-button skeleton';
        headerSkeleton.innerHTML = `
            <div class="skeleton-avatar" style="width: 26px; height: 26px;"></div>
            <div class="skeleton-text" style="width: 80px; height: 16px;"></div>
        `;
        headerHighlight.replaceWith(headerSkeleton);
    }

    const upperInfo = document.querySelector('.upper-info');
    let avatarOriginal, nameOriginal, uidOriginal;
    let avatarSkeleton, nameSkeleton, uidSkeleton;
    if (upperInfo) {
        avatarOriginal = upperInfo.querySelector('.avatar');
        nameOriginal = upperInfo.querySelector('.name');
        uidOriginal = upperInfo.querySelector('.uid');

        if (avatarOriginal) {
            avatarSkeleton = document.createElement('div');
            avatarSkeleton.className = 'skeleton-avatar skeleton';
            avatarSkeleton.style.width = '70px';
            avatarSkeleton.style.height = '70px';
            avatarOriginal.style.display = 'none';
            avatarOriginal.parentElement.insertBefore(avatarSkeleton, avatarOriginal);
        }
        if (nameOriginal) {
            nameSkeleton = document.createElement('div');
            nameSkeleton.className = 'skeleton-text skeleton';
            nameSkeleton.style.width = '160px';
            nameSkeleton.style.height = '20px';
            nameOriginal.style.display = 'none';
            nameOriginal.parentElement.insertBefore(nameSkeleton, nameOriginal);
        }
        if (uidOriginal) {
            uidSkeleton = document.createElement('div');
            uidSkeleton.className = 'skeleton-text skeleton small';
            uidSkeleton.style.width = '100px';
            uidSkeleton.style.height = '16px';
            uidOriginal.style.display = 'none';
            uidOriginal.parentElement.insertBefore(uidSkeleton, uidOriginal);
        }
    }

    const replaceRightCellWithSkeleton = (selector) => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const parent = el.parentElement;
        const sk = document.createElement('div');
        sk.className = 'skeleton-text skeleton';
        sk.style.width = '140px';
        sk.style.height = '18px';
        el.replaceWith(sk);
        return sk;
    };

    const roleSkeleton = replaceRightCellWithSkeleton('.role');
    const emailSkeleton = replaceRightCellWithSkeleton('.email');
    const creationSkeleton = replaceRightCellWithSkeleton('.creation');

    try {
        const accountData = await apiRequest('/account/details', 'GET');

        console.log(accountData)

        const updateElement = (selector, value) => {
            const element = document.querySelector(selector);
            if (element && value) element.textContent = value;
        };

        if (headerSkeleton && headerActions) {
            const newHighlight = document.createElement('div');
            newHighlight.className = 'highlight';
            newHighlight.innerHTML = `
                <span class="icon"><img class="avatar" src="${accountData.avatarUrl || '/img/ava.jpg'}" alt=""></span>
                <span class="header-name">${accountData.login || ''}</span>
            `;
            headerSkeleton.replaceWith(newHighlight);
        } else {
            updateElement('.header-name', accountData.login);
        }

        if (nameOriginal) {
            nameOriginal.textContent = accountData.login || '';
            nameOriginal.style.display = '';
            if (nameSkeleton) nameSkeleton.remove();
        }
        if (uidOriginal) {
            const idSpan = uidOriginal.querySelector('.id');
            if (idSpan) idSpan.textContent = accountData.id || '';
            uidOriginal.style.display = '';
            if (uidSkeleton) uidSkeleton.remove();
        }
        if (avatarOriginal) {
            if (accountData.avatarUrl) avatarOriginal.src = accountData.avatarUrl;
            avatarOriginal.style.display = '';
            if (avatarSkeleton) avatarSkeleton.remove();
        }

        const restoreRightCell = (skeletonNode, className, value) => {
            if (!skeletonNode) return;
            const span = document.createElement('span');
            span.className = className;
            span.textContent = value || '';
            skeletonNode.replaceWith(span);
        };

        restoreRightCell(roleSkeleton, 'role', accountData.role);
        restoreRightCell(emailSkeleton, 'email', accountData.email);
        restoreRightCell(
            creationSkeleton,
            'creation',
            new Intl.DateTimeFormat('ru', { dateStyle: 'medium' }).format(new Date(accountData.createdAt))
        );

        const applyRoleBadgeColor = (roleValue) => {
            const roleElement = document.querySelector('.role');
            if (!roleElement) return;
            const roleColors = {
                default: '#0F0F10',
                alpha: '#409E67',
                beta: '#4E409E',
                youtube: '#9E5340',
                moder: '#236BF2',
                admin: '#9E4042',
            };
            const normalized = (roleValue || '').toString().trim().toLowerCase();
            const color = roleColors[normalized] || roleColors.default;
            roleElement.style.backgroundColor = color;
        };

        applyRoleBadgeColor(accountData.role);

        const headerAvatar = document.querySelector('header .avatar');
        if (headerAvatar && accountData.avatarUrl) headerAvatar.src = accountData.avatarUrl;

        const logoutBtn = document.querySelector('.quit');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                try {
                    await apiRequest('/launcher/logout', 'POST');
                } catch (error) {
                    console.error('Ошибка при выходе:', error);
                } finally {
                    setAuthToken(null);
                    window.location.href = '/signin';
                }
            });
        }

        const avatarWrapper = document.getElementById('wrapper');
        const profileAvatarImg = document.querySelector('.upper-info .avatar');
        const headerAvatarImg = document.querySelector('header .avatar');

        const createHiddenFileInput = () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.style.display = 'none';
            document.body.appendChild(input);
            return input;
        };

        const uploadAvatar = async (file) => {
            const maxSizeBytes = 7 * 1024 * 1024; // 7MB
            if (!file) return;
            if (!file.type.startsWith('image/')) {
                if (window.__toast) window.__toast('Выберите файл изображения.', 'error'); else alert('Выберите файл изображения.');
                return;
            }
            if (file.size > maxSizeBytes) {
                if (window.__toast) window.__toast('Файл слишком большой (до 7 МБ).', 'error'); else alert('Файл слишком большой (до 7 МБ).');
                return;
            }

            try {
                const formData = new FormData();
                formData.append('file', file);

                const res = await fetch(`${API_BASE_URL}/account/avatar`, {
                    method: 'POST',
                    headers: jwtToken ? { 'Authorization': `Bearer ${jwtToken}` } : {},
                    body: formData,
                    credentials: 'include',
                    mode: 'cors',
                });

                let data = null;
                try { data = await res.json(); } catch (e) {}

                if (!res.ok) {
                    const msg = data?.message || `Не удалось загрузить аватар (${res.status})`;
                    throw new Error(msg);
                }

                const reader = new FileReader();
                reader.onload = () => {
                    const previewUrl = reader.result;
                    if (profileAvatarImg && previewUrl) profileAvatarImg.src = previewUrl;
                    if (headerAvatarImg && previewUrl) headerAvatarImg.src = previewUrl;
                };
                reader.readAsDataURL(file);

                if (window.__toast) window.__toast('Аватар обновлён', 'success'); else alert('Аватар обновлён');
            } catch (error) {
                const msg = error.message || 'Ошибка загрузки аватара';
                if (window.__toast) window.__toast(msg, 'error'); else alert(msg);
            }
        };

        const existingAvatarInput = document.getElementById('avatar-file-input');

        if (!existingAvatarInput && avatarWrapper) {
            avatarWrapper.addEventListener('click', () => {
                const input = createHiddenFileInput();
                input.addEventListener('change', () => {
                    const file = input.files && input.files[0];
                    uploadAvatar(file);
                    input.remove();
                }, { once: true });
                input.click();
            });
        }

        try {
            const sub = await apiRequest('/subscription/verify', 'GET');
            if (sub && sub.expiration) {
                const creationRow = document.querySelector('.creation')?.closest('.user-sub');
                const parentBox = document.querySelector('.box');
                const container = creationRow?.parentElement || parentBox;
                if (container) {
                    const row = document.createElement('div');
                    row.className = 'user-sub';
                    const dateStr = new Intl.DateTimeFormat('ru', { dateStyle: 'medium' }).format(new Date(sub.expiration));
                    row.innerHTML = `
                        <div class="till">Подписка до</div>
                        <div class="till"><span class="subscription-until">${dateStr}</span></div>
                    `;
                    if (creationRow && creationRow.nextSibling) {
                        container.insertBefore(row, creationRow.nextSibling);
                    } else {
                        container.appendChild(row);
                    }
                }
            }
        } catch (e) {
        }

        const keySubmitBtn = document.getElementById('key-submit-btn');
        const keyInput = document.getElementById('key-activation-input');
        const keyPopupOverlay = document.getElementById('key-popup-overlay');
        const keyPopupClose = document.getElementById('key-popup-close');
        const enterKeyBtn = document.getElementById('enter-key-btn');

        const closeKeyPopup = () => {
            if (keyPopupOverlay) keyPopupOverlay.style.display = 'none';
        };

        if (keyPopupClose) {
            keyPopupClose.addEventListener('click', closeKeyPopup);
        }

        if (enterKeyBtn && keyPopupOverlay) {
            enterKeyBtn.addEventListener('click', () => {
                keyPopupOverlay.style.display = 'flex';
                if (keyInput) {
                    setTimeout(() => keyInput.focus(), 0);
                }
            });
        }

        const activateGiftKey = async () => {
            const key = keyInput ? keyInput.value.trim() : '';
            if (!key) {
                if (window.__toast) window.__toast('Введите ключ.', 'error'); else alert('Введите ключ.');
                return;
            }
            try {
                const response = await apiRequest('/keys/usekey', 'POST', { "key": key });
                const expiration = response && (response.expiration || response.data?.expiration);
                if (window.__toast) window.__toast('Ключ активирован', 'success'); else alert('Ключ активирован.');
                closeKeyPopup();

                try {
                    const sub = await apiRequest('/subscription/verify', 'GET');
                    const exp = sub?.expiration || expiration;
                    if (exp) {
                        const dateStr = new Intl.DateTimeFormat('ru', { dateStyle: 'medium' }).format(new Date(exp));
                        let subSpan = document.querySelector('.subscription-until');
                        if (subSpan) {
                            subSpan.textContent = dateStr;
                        } else {
                            const creationRow = document.querySelector('.creation')?.closest('.user-sub');
                            const parentBox = document.querySelector('.box');
                            const container = creationRow?.parentElement || parentBox;
                            if (container) {
                                const row = document.createElement('div');
                                row.className = 'user-sub';
                                row.innerHTML = `
                                    <div class="till">Подписка до</div>
                                    <div class="till"><span class="subscription-until">${dateStr}</span></div>
                                `;
                                if (creationRow && creationRow.nextSibling) {
                                    container.insertBefore(row, creationRow.nextSibling);
                                } else {
                                    container.appendChild(row);
                                }
                            }
                        }
                    }
                } catch (e) {}
            } catch (error) {
                const msg = error.data?.message || error.message || 'Не удалось активировать ключ';
                if (window.__toast) window.__toast("Неверный ключ", 'error', 4000); else alert(msg);
            }
        };

        if (keySubmitBtn && keyInput) {
            keySubmitBtn.addEventListener('click', activateGiftKey);
            keyInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    activateGiftKey();
                }
            });
        }

        const extendSubscriptionBtn = document.getElementById('extend-subscription-btn');
        if (extendSubscriptionBtn) {
            extendSubscriptionBtn.addEventListener('click', () => {
                window.location.href = '/purchase';
            });
        }

        const downloadBtn = document.getElementById('download-btn');
        if (downloadBtn) {
            downloadBtn.addEventListener('click', async () => {
                try {
                    const token = jwtToken || localStorage.getItem('jwtToken');
                    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

                    const link = document.createElement('a');
                    link.href = `${API_BASE_URL}/launcher/downloadLauncher`;
                    link.style.display = 'none';
                    
                    const response = await fetch(`${API_BASE_URL}/launcher/downloadLauncher`, {
                        method: 'GET',
                        headers,
                        credentials: 'include'
                    });

                    if (response.status === 401) {
                        if (window.__toast) window.__toast('Необходимо авторизоваться', 'error'); else alert('Необходимо авторизоваться');
                        window.location.href = '/signin';
                        return;
                    }

                    if (!response.ok) {
                        const errorText = await response.text();
                        const errorMsg = errorText || 'Не удалось скачать лоадер';
                        if (window.__toast) window.__toast(errorMsg, 'error'); else alert(errorMsg);
                        return;
                    }

                    const blob = await response.blob();
                    const url = window.URL.createObjectURL(blob);
                    link.download = 'launcher.exe';
                    link.href = url;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(url);

                    if (window.__toast) window.__toast('Лоадер скачивается', 'success');
                } catch (error) {
                    console.error('Ошибка при скачивании лоадера:', error);
                    const msg = error.message || 'Ошибка при скачивании лоадера';
                    if (window.__toast) window.__toast(msg, 'error'); else alert(msg);
                }
            });
        }

    } catch (error) {
        console.error('Error loading profile:', error);
    }
});

class SimpleAvatarCropper {
    constructor() {
        this.modal = document.getElementById('avatar-modal-overlay');
        this.canvas = document.getElementById('avatar-crop-canvas');
        this.ctx = this.canvas?.getContext('2d');
        this.fileInput = document.getElementById('avatar-file-input');
        this.cropSelector = document.getElementById('crop-selector');
        this.cropSection = document.getElementById('avatar-crop-section');
        
        this.currentImage = null;
        this.cropData = { x: 0, y: 0, width: 150, height: 150 };
        this.isDragging = false;
        this.isResizing = false;
        this.resizeHandle = null;
        
        if (this.modal && this.canvas && this.fileInput) {
            this.init();
        }
    }

    init() {
        const avatarWrapper = document.getElementById('wrapper');
        if (avatarWrapper) {
            avatarWrapper.addEventListener('click', () => {
                this.fileInput.click();
            });
        }

        this.fileInput.addEventListener('change', (e) => {
            if (e.target.files[0]) {
                this.handleFileSelect(e.target.files[0]);
            }
        });

        const cancelBtn = document.getElementById('avatar-cancel-btn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.closeModal());
        }

        const saveBtn = document.getElementById('avatar-save-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveAvatar());
        }

        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.closeModal();
            }
        });

        this.setupCropSelector();
    }

    handleFileSelect(file) {
        if (!file.type.startsWith('image/')) {
            if (window.__toast) {
                __toast('Выберите изображение', 'error');
            }
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            if (window.__toast) {
                __toast('Размер файла не должен превышать 5 МБ', 'error');
            }
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.loadImage(e.target.result);
        };
        reader.readAsDataURL(file);
    }

    loadImage(src) {
        const img = new Image();
        img.onload = () => {
            this.currentImage = img;
            this.drawImageToCanvas();
            this.showCropSection();
            this.openModal();
            this.resetCropSelector();
        };
        img.src = src;
    }

    showCropSection() {
        if (this.cropSection) {
            this.cropSection.style.display = 'block';
        }
    }

    openModal() {
        this.modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        this.modal.style.display = 'none';
        document.body.style.overflow = '';
        
        if (this.cropSection) {
            this.cropSection.style.display = 'none';
        }
        
        this.currentImage = null;
        this.fileInput.value = '';
    }

    drawImageToCanvas() {
        const img = this.currentImage;
        const maxWidth = 400;
        const maxHeight = 300;
        
        let { width, height } = img;
        
        if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width *= ratio;
            height *= ratio;
        }
        
        this.canvas.width = width;
        this.canvas.height = height;
        
        this.ctx.clearRect(0, 0, width, height);
        this.ctx.drawImage(img, 0, 0, width, height);
    }

    resetCropSelector() {
        const canvasRect = this.canvas.getBoundingClientRect();
        const size = Math.min(canvasRect.width, canvasRect.height) * 0.6;
        
        this.cropData = {
            x: (canvasRect.width - size) / 2,
            y: (canvasRect.height - size) / 2,
            width: size,
            height: size
        };
        
        this.updateCropSelector();
    }

    setupCropSelector() {
        if (!this.cropSelector) return;

        this.cropSelector.addEventListener('mousedown', (e) => {
            if (!e.target.classList.contains('crop-handle')) {
                this.isDragging = true;
                this.startX = e.clientX - this.cropData.x;
                this.startY = e.clientY - this.cropData.y;
            }
        });

        document.querySelectorAll('.crop-handle').forEach(handle => {
            handle.addEventListener('mousedown', (e) => {
                e.stopPropagation();
                this.isResizing = true;
                this.resizeHandle = handle.classList[1];
                this.startX = e.clientX;
                this.startY = e.clientY;
                this.startCropData = { ...this.cropData };
            });
        });

        document.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                this.handleDrag(e);
            } else if (this.isResizing) {
                this.handleResize(e);
            }
        });

        document.addEventListener('mouseup', () => {
            this.isDragging = false;
            this.isResizing = false;
            this.resizeHandle = null;
        });
    }

    handleDrag(e) {
        const canvasRect = this.canvas.getBoundingClientRect();
        
        let newX = e.clientX - this.startX;
        let newY = e.clientY - this.startY;
        
        newX = Math.max(0, Math.min(newX, canvasRect.width - this.cropData.width));
        newY = Math.max(0, Math.min(newY, canvasRect.height - this.cropData.height));
        
        this.cropData.x = newX;
        this.cropData.y = newY;
        
        this.updateCropSelector();
    }

    handleResize(e) {
        const deltaX = e.clientX - this.startX;
        const deltaY = e.clientY - this.startY;
        const canvasRect = this.canvas.getBoundingClientRect();
        
        let newData = { ...this.startCropData };
        const delta = Math.max(Math.abs(deltaX), Math.abs(deltaY));
        
        if (this.resizeHandle.includes('right')) {
            newData.width = Math.min(this.startCropData.width + delta, canvasRect.width - newData.x);
        }
        if (this.resizeHandle.includes('bottom')) {
            newData.height = Math.min(this.startCropData.height + delta, canvasRect.height - newData.y);
        }
        if (this.resizeHandle.includes('left')) {
            const maxDelta = Math.min(delta, newData.x);
            newData.x = this.startCropData.x - maxDelta;
            newData.width = this.startCropData.width + maxDelta;
        }
        if (this.resizeHandle.includes('top')) {
            const maxDelta = Math.min(delta, newData.y);
            newData.y = this.startCropData.y - maxDelta;
            newData.height = this.startCropData.height + maxDelta;
        }
        
        const size = Math.min(newData.width, newData.height);
        newData.width = size;
        newData.height = size;
        
        if (size >= 40) {
            this.cropData = newData;
            this.updateCropSelector();
        }
    }

    updateCropSelector() {
        Object.assign(this.cropSelector.style, {
            left: this.cropData.x + 'px',
            top: this.cropData.y + 'px',
            width: this.cropData.width + 'px',
            height: this.cropData.height + 'px'
        });
    }

    async saveAvatar() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = 200;
    canvas.height = 200;
    
    const scaleX = this.canvas.width / this.canvas.getBoundingClientRect().width;
    const scaleY = this.canvas.height / this.canvas.getBoundingClientRect().height;
    
    ctx.drawImage(
        this.canvas,
        this.cropData.x * scaleX,
        this.cropData.y * scaleY,
        this.cropData.width * scaleX,
        this.cropData.height * scaleY,
        0, 0, 200, 200
    );
    
    try {
        const blob = await new Promise((resolve, reject) => {
            canvas.toBlob((b) => {
                if (b) {
                    resolve(b);
                } else {
                    reject(new Error('Failed to create blob'));
                }
            }, 'image/jpeg', 0.9);
        });
        
        const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
        
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch(`${API_BASE_URL}/account/avatar`, {
            method: 'POST',
            headers: jwtToken ? { 'Authorization': `Bearer ${jwtToken}` } : {},
            body: formData,
            credentials: 'include',
            mode: 'cors',
        });

        let data = null;
        try { data = await res.json(); } catch (e) {}

        if (!res.ok) {
            const msg = data?.message || `Не удалось загрузить аватар (${res.status})`;
            throw new Error(msg);
        }

        const reader = new FileReader();
        reader.onload = () => {
            const previewUrl = reader.result;
            const avatar = document.querySelector('.avatar');
            const headerAvatar = document.querySelector('header .avatar');
            
            if (avatar && previewUrl) avatar.src = previewUrl;
            if (headerAvatar && previewUrl) headerAvatar.src = previewUrl;
        };
        reader.readAsDataURL(file);
        
        if (window.__toast) {
            __toast('Аватарка успешно обновлена!', 'success');
        }
        
        this.closeModal();
        
    } catch (error) {
        console.error(error);
        if (window.__toast) {
            __toast('Не удалось загрузить аватарку', 'error');
        }
    }
}

}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new SimpleAvatarCropper();
    });
} else {
    new SimpleAvatarCropper();
}
