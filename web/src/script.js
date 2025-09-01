document.addEventListener('DOMContentLoaded', () => {
    console.log("Welcome to Flower Travel!");

    const packagesSection = document.getElementById('packages');
    if (!packagesSection) {
        console.error("The 'packages' section was not found in the DOM.");
        return;
    }

    const cardContainer = document.createElement('div');
    cardContainer.className = 'card-container';
    packagesSection.appendChild(cardContainer);

    const API_URL = 'http://localhost:4000/api';

    const fetchProducts = async () => {
        try {
            const response = await fetch(`${API_URL}/products`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const products = await response.json();

            if (products.length === 0) {
                packagesSection.innerHTML = '<h2>스페셜 패키지</h2><p>현재 준비된 패키지가 없습니다. 곧 멋진 상품으로 찾아뵙겠습니다.</p>';
                return;
            }
            
            cardContainer.innerHTML = ''; // Clear previous content

            products.forEach(product => {
                const card = document.createElement('div');
                card.className = 'card';

                const img = document.createElement('img');
                img.src = product.coverImage || 'https://images.unsplash.com/photo-1549918828-53f1ba227014?q=80&w=1974&auto=format&fit=crop';
                img.alt = product.name;

                const title = document.createElement('h3');
                title.textContent = product.name;

                const description = document.createElement('p');
                description.textContent = product.description || '멋진 여행을 떠나보세요.';
                
                const price = document.createElement('p');
                price.className = 'price';
                price.textContent = `가격: ${new Intl.NumberFormat('ko-KR').format(product.basePrice)}원`;

                card.appendChild(img);
                card.appendChild(title);
                card.appendChild(description);
                card.appendChild(price);
                cardContainer.appendChild(card);
            });

        } catch (error) {
            console.error('Failed to fetch products:', error);
            packagesSection.innerHTML = '<h2>스페셜 패키지</h2><p>상품을 불러오는 데 실패했습니다. 잠시 후 다시 시도해주세요.</p>';
        }
    };

    fetchProducts();
});