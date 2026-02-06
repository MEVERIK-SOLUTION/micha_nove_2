document.addEventListener("DOMContentLoaded", () => {
    const steps = {
        1: document.getElementById('step1'),
        2: document.getElementById('step2'),
        3: document.getElementById('step3'),
        4: document.getElementById('step4')
    };
    let currentStep = 1;
    let tiles = [];
    let selectedTile = null;
    let roomArea = 0;

    // Navigation functions
    function showStep(step) {
        for (const key in steps) {
            steps[key].classList.add('hidden');
        }
        steps[step].classList.remove('hidden');
        currentStep = step;
    }

    // Step 1 -> compute room area on the fly if width & length both valid
    const roomWidthInput = document.getElementById('roomWidth');
    const roomLengthInput = document.getElementById('roomLength');
    roomWidthInput.addEventListener('input', updateArea);
    roomLengthInput.addEventListener('input', updateArea);

    function updateArea() {
        const width = parseFloat(roomWidthInput.value);
        const length = parseFloat(roomLengthInput.value);
        if (!isNaN(width) && !isNaN(length) && width > 0 && length > 0) {
            roomArea = parseFloat((width * length).toFixed(2));
        } else {
            roomArea = 0;
        }
    }

    // Buttons
    document.getElementById('next1').addEventListener('click', () => {
        updateArea();
        if (roomArea > 0) {
            showStep(2);
        } else {
            alert('Vyplňte prosím šířku a délku místnosti.');
        }
    });

    document.getElementById('back2').addEventListener('click', () => showStep(1));
    document.getElementById('next2').addEventListener('click', () => {
        if (selectedTile) {
            showStep(3);
        } else {
            alert('Vyberte prosím dlažbu.');
        }
    });
    document.getElementById('back3').addEventListener('click', () => showStep(2));
    document.getElementById('next3').addEventListener('click', () => {
        showStep(4);
        showSummary();
    });
    document.getElementById('back4').addEventListener('click', () => showStep(3));
    document.getElementById('restart').addEventListener('click', () => {
        location.reload();
    });

    // Tile selection
    const tileSelect = document.getElementById('tileSelect');
    const tileInfoDiv = document.getElementById('tileInfo');

    tileSelect.addEventListener('change', () => {
        const selectedName = tileSelect.value;
        selectedTile = tiles.find(t => t.name === selectedName);
        renderTileInfo();
    });

    function renderTileInfo() {
        if (selectedTile) {
            const { name, price, formats, surface, areaPerTile } = selectedTile;
            tileInfoDiv.innerHTML = `<h3>${name}</h3>
                <p>Cena: <strong>${price} Kč/m²</strong></p>
                <p>Formát: ${formats ? formats.join(', ') : 'N/A'}</p>
                <p>Povrch: ${surface ? surface.join(', ') : 'N/A'}</p>
                <p>Odhadované balení: ${areaPerTile ? areaPerTile + ' m² na kus' : 'N/A'}</p>`;
        } else {
            tileInfoDiv.innerHTML = '';
        }
    }

    // Load catalog
    function loadCatalog() {
        fetch('/catalog.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Soubor katalogu nelze načíst');
                }
                return response.json();
            })
            .then(data => {
                // Data is expected as an array of tile objects
                if (Array.isArray(data) && data.length > 0) {
                    tiles = data;
                } else {
                    throw new Error('Katalog je prázdný nebo ve špatném formátu');
                }
                populateTileSelect();
            })
            .catch(error => {
                console.warn(error);
                // fallback dataset
                tiles = [
                    {
                        name: 'Dlažba Porto 30x30',
                        price: 499,
                        formats: ['30x30 cm'],
                        surface: ['lesklá'],
                        areaPerTile: 0.09
                    },
                    {
                        name: 'Dlažba Rustic 60x60',
                        price: 699,
                        formats: ['60x60 cm'],
                        surface: ['matná'],
                        areaPerTile: 0.36
                    },
                    {
                        name: 'Dlažba Modern 45x45',
                        price: 599,
                        formats: ['45x45 cm'],
                        surface: ['pololesklá'],
                        areaPerTile: 0.2025
                    }
                ];
                populateTileSelect();
            });
    }

    function populateTileSelect() {
        // Clear existing options besides the placeholder
        tileSelect.innerHTML = '<option value="" disabled selected>Vyberte dlažbu...</option>';
        tiles.forEach(tile => {
            const option = document.createElement('option');
            option.value = tile.name;
            option.textContent = `${tile.name} – od ${tile.price} Kč/m²`;
            tileSelect.appendChild(option);
        });
    }

    // Summary generation
    function showSummary() {
        const includeInstallation = document.getElementById('includeInstallation').checked;
        const installationPricePerM2 = 500;
        const pricePerM2 = selectedTile ? selectedTile.price : 0;
        const materialCost = parseFloat((roomArea * pricePerM2).toFixed(2));
        let installationCost = 0;
        if (includeInstallation) {
            installationCost = parseFloat((roomArea * installationPricePerM2).toFixed(2));
        }
        const total = materialCost + installationCost;
        const summaryDiv = document.getElementById('summary');
        summaryDiv.innerHTML = `<p><strong>Plocha místnosti:</strong> ${roomArea} m²</p>
            <p><strong>Dlažba:</strong> ${selectedTile.name}</p>
            <p><strong>Cena materiálu:</strong> ${materialCost} Kč</p>
            <p><strong>Cena montáže:</strong> ${installationCost} Kč</p>
            <p><strong>Celkem:</strong> ${total} Kč</p>`;
    }

    // Initialize
    loadCatalog();
});
