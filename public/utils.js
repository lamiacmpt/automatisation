// Fonctions utilitaires sécurisées pour éviter les XSS

/**
 * Échappe les caractères HTML pour éviter les attaques XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Crée un élément de manière sécurisée
 */
function createElement(tag, attributes = {}, textContent = '') {
    const element = document.createElement(tag);
    Object.keys(attributes).forEach(key => {
        if (key === 'class') {
            element.className = attributes[key];
        } else {
            element.setAttribute(key, attributes[key]);
        }
    });
    if (textContent) {
        element.textContent = textContent;
    }
    return element;
}

/**
 * Crée un élément option de manière sécurisée
 */
function createOption(value, text) {
    const option = createElement('option', { value: escapeHtml(value) }, escapeHtml(text));
    return option;
}

/**
 * Vide un élément de manière sécurisée
 */
function clearElement(element) {
    if (element) {
        while (element.firstChild) {
            element.removeChild(element.firstChild);
        }
    }
}

