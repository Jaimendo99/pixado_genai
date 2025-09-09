document.addEventListener('DOMContentLoaded', async () => {
    const imageGallery = document.getElementById('image-gallery');
    const modelFilter = document.getElementById('model-filter');
    const qualityFilter = document.getElementById('quality-filter');
    const promptFilter = document.getElementById('prompt-filter');
    const avgPrices = document.getElementById('avg-prices');
    const imageModal = new bootstrap.Modal(document.getElementById('image-modal'));
    const modalImage = document.getElementById('modal-image');
    const modalDetails = document.getElementById('modal-details');
    const modalTitle = document.getElementById('image-modal-title');

    let imageData = [];

    const allFiles = ['CHATGPT-HQCU-P1.png', 'CHATGPT-HQCU-P2.png', 'CHATGPT-HQCU-P3.png', 'CHATGPT-HQFB-P1.png', 'CHATGPT-HQFB-P2.png', 'CHATGPT-HQFB-P3.png', 'CHATGPT-LQCU-P1.png', 'CHATGPT-LQCU-P2.png', 'CHATGPT-LQCU-P3.png', 'CHATGPT-LQFB-P1.png', 'CHATGPT-LQFB-P2.png', 'CHATGPT-LQFB-P3.png', 'FLUX-3L-P1.jpg', 'FLUX-3L-P2.jpg', 'FLUX-3L-P3.jpg', 'FLUX-3Q-P1.jpg', 'FLUX-3Q-P2.jpg', 'FLUX-3Q-P3.jpg', 'FLUX-7L-P1.jpg', 'FLUX-7L-P2.jpg', 'FLUX-7L-P3.jpg', 'FLUX-7Q-P1.webp', 'FLUX-7Q-P2.webp', 'FLUX-7Q-P3.webp', 'GEMINI-HQCU-P1.jpeg', 'GEMINI-HQCU-P2.jpeg', 'GEMINI-HQCU-P3.jpeg', 'GEMINI-HQFB-P1.jpeg', 'GEMINI-HQFB-P2.jpeg', 'GEMINI-HQFB-P3.jpeg', 'GEMINI-LQCU-P1.jpeg', 'GEMINI-LQCU-P2.jpeg', 'GEMINI-LQCU-P3.jpeg', 'GEMINI-LQFB-P1.jpeg', 'GEMINI-LQFB-P2.jpeg', 'GEMINI-LQFB-P3.jpeg'];
    const imageExtensions = ['.png', '.jpg', '.jpeg', '.webp'];
    const files = allFiles.filter(file => imageExtensions.some(ext => file.toLowerCase().endsWith(ext)));

    const response = await fetch('models_prices.csv');
    const pricesText = await response.text();
    const pricesData = pricesText.split('\n').slice(1).map(row => {
        const columns = row.split(',');
        return {
            model: columns[0].trim(),
            variant: columns[1].trim(),
            prompt: columns[2].trim(),
            price: parseFloat(columns[8])
        };
    }).filter(r => r.price);

    imageData = files.map(file => {
        const [modelName, quality, prompt] = file.split('.')[0].split('-');
        const priceInfo = pricesData.find(p => 
            p.model.toLowerCase() === (modelName === 'CHATGPT' ? 'gpt' : modelName.toLowerCase()) &&
            p.variant.replace('-', '') === quality &&
            p.prompt === prompt.replace('P', '')
        );

        return {
            path: file,
            model: modelName,
            quality: quality,
            prompt: prompt,
            price: priceInfo ? priceInfo.price : 0
        };
    });

    const calculateAveragePrices = () => {
        const modelPrices = {};
        imageData.forEach(img => {
            if (!modelPrices[img.model]) {
                modelPrices[img.model] = [];
            }
            modelPrices[img.model].push(img.price);
        });

        let avgPricesHTML = '';
        for (const model in modelPrices) {
            const avg = modelPrices[model].reduce((a, b) => a + b, 0) / modelPrices[model].length;
            avgPricesHTML += `<div class="col"><h5>${model} Avg Price: $${avg.toFixed(4)}</h5></div>`;
        }
        avgPrices.innerHTML = avgPricesHTML;
    };

    const populateFilters = () => {
        const models = [...new Set(imageData.map(img => img.model))];
        const qualities = [...new Set(imageData.map(img => img.quality))];
        const prompts = [...new Set(imageData.map(img => img.prompt))];

        models.forEach(model => modelFilter.innerHTML += `<option value="${model}">${model}</option>`);
        qualities.forEach(quality => qualityFilter.innerHTML += `<option value="${quality}">${quality}</option>`);
        prompts.forEach(prompt => promptFilter.innerHTML += `<option value="${prompt}">${prompt}</option>`);
    };

    const logos = {
        'CHATGPT': 'https://upload.wikimedia.org/wikipedia/commons/4/4d/OpenAI_Logo.svg',
        'GEMINI': 'https://upload.wikimedia.org/wikipedia/commons/a/a4/Google_Gemini_logo.svg',
        'FLUX': '' // Placeholder for Flux logo
    };

    const renderGallery = (images) => {
        imageGallery.innerHTML = '';
        images.forEach(image => {
            const logoUrl = logos[image.model];
            const logoHtml = image.model === 'FLUX' 
                ? `<h5 class="card-title mb-0">${image.model}</h5>` 
                : `<img src="${logoUrl}" alt="${image.model}" class="card-logo">`;

            const card = `
                <div class="col-md-4 mb-4">
                    <div class="card h-100" data-path="${image.path}">
                        <div class="card-header">
                            ${logoHtml}
                            <small class="text-muted">${image.quality}</small>
                        </div>
                        <img src="${image.path}" class="card-img-top" alt="${image.path}">
                        <div class="card-footer">
                            <span>Prompt: <strong>${image.prompt}</strong></span>
                            <span class="card-price">${image.price.toFixed(4)}</span>
                        </div>
                    </div>
                </div>`;
            imageGallery.innerHTML += card;
        });
    };

    const filterImages = () => {
        const selectedModel = modelFilter.value;
        const selectedQuality = qualityFilter.value;
        const selectedPrompt = promptFilter.value;

        const filteredImages = imageData.filter(image => 
            (selectedModel === 'all' || image.model === selectedModel) &&
            (selectedQuality === 'all' || image.quality === selectedQuality) &&
            (selectedPrompt === 'all' || image.prompt === selectedPrompt)
        );
        renderGallery(filteredImages);
    };

    imageGallery.addEventListener('click', e => {
        const card = e.target.closest('.card');
        if (card) {
            const imagePath = card.dataset.path;
            const image = imageData.find(img => img.path === imagePath);
            
            modalImage.src = image.path;
            modalTitle.textContent = image.path;
            modalDetails.innerHTML = `
                <li class="list-group-item"><b>Model:</b> ${image.model}</li>
                <li class="list-group-item"><b>Quality:</b> ${image.quality}</li>
                <li class="list-group-item"><b>Prompt:</b> ${image.prompt}</li>
                <li class="list-group-item"><b>Price:</b> $${image.price.toFixed(4)}</li>
            `;
            imageModal.show();
        }
    });

    modelFilter.addEventListener('change', filterImages);
    qualityFilter.addEventListener('change', filterImages);
    promptFilter.addEventListener('change', filterImages);

    calculateAveragePrices();
    populateFilters();
    renderGallery(imageData);
});