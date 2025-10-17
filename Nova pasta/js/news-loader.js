class BrazilianNewsLoader {
    constructor() {
        this.newsContainer = document.getElementById('news-container');
        this.stateSelect = document.getElementById('state-select');
        this.currentFilter = 'all';

        // Fonte real: Agência Brasil
        this.source = {
            name: 'Agência Brasil (RSS)',
            type: 'federal',
            states: 'all',
            color: '#009C3B'
        };

        this.realNewsData = [];

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadNews();
        setInterval(() => this.loadNews(), 20 * 60 * 1000);
    }

    setupEventListeners() {
        this.stateSelect.addEventListener('change', (e) => {
            this.currentFilter = e.target.value;
            this.displayFilteredNews();
        });
    }

    async loadNews() {
        this.showLoading();
        try {
            const res = await fetch("https://api.rss2json.com/v1/api.json?rss_url=https://agenciabrasil.ebc.com.br/rss");
            const data = await res.json();

            this.realNewsData = data.items.map((item, index) => ({
                id: `real-${index}`,
                title: item.title,
                description: item.description || item.contentSnippet || 'Sem descrição.',
                state: 'BR',
                region: 'federal',
                source: this.source,
                published: item.pubDate,
                priority: Math.random() > 0.7 ? 'high' : 'normal'
            }));

            this.displayFilteredNews();
        } catch (error) {
            console.error("Erro ao carregar RSS:", error);
            this.showNoNews("Erro ao carregar notícias. Tente novamente mais tarde.");
        }
    }

    displayFilteredNews() {
        const filteredNews = this.currentFilter === 'all'
            ? this.realNewsData
            : this.realNewsData.filter(item => item.state === this.currentFilter);

        if (!filteredNews || filteredNews.length === 0) {
            this.showNoNews();
            return;
        }

        this.displayNews(filteredNews.slice(0, 15));
    }

    showLoading() {
        this.newsContainer.innerHTML = '<div class="loading">Carregando notícias da Agência Brasil...</div>';
    }

    showNoNews(msg = 'Nenhuma notícia encontrada.') {
        this.newsContainer.innerHTML = `<div class="no-news">${msg}</div>`;
    }

    displayNews(news) {
        this.newsContainer.innerHTML = news.map(item => `
            <article class="news-card">
                ${item.priority === 'high' ? '<div class="news-badge">🔥 Destaque</div>' : ''}
                <div class="news-image" style="background: linear-gradient(45deg, ${item.source.color}80, ${item.source.color}40);">
                    <span>🇧🇷</span>
                </div>
                <div class="news-content">
                    <h2 class="news-title">${this.escapeHtml(item.title)}</h2>
                    <p class="news-description">${item.description}</p>
                    <div class="news-meta">
                        <div class="news-source">
                            <span>${item.source.name}</span>
                        </div>
                        <div class="news-date">${this.formatDate(item.published)}</div>
                    </div>
                </div>
            </article>
        `).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new BrazilianNewsLoader();
});
