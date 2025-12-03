/**
 * Mock Data Generator
 * Simulates data structures from Judit API
 */

const LAWYERS = ['Dr. Silva', 'Dra. Santos', 'Dr. Oliveira'];
const PARTIES = [
    'Banco do Brasil S.A.',
    'Caixa Econômica Federal',
    'José da Silva',
    'Maria Oliveira',
    'Construtora Tenda',
    'Município do Rio de Janeiro'
];
const COURTS = ['TJRJ', 'TJSP', 'TRT1', 'TRF2'];

const STEPS_CONTENT = [
    'Conclusos para decisão',
    'Expedição de Mandado de Citação',
    'Juntada de Petição de Embargos de Declaração',
    'Audiência de Conciliação designada',
    'Publicação de Sentença',
    'Remessa ao Tribunal de Justiça',
    'Baixa Definitiva',
    'Decurso de Prazo'
];

const PHASES = ['Inicial', 'Citação', 'Instrução', 'Sentença', 'Recurso', 'Baixa/Arquivado'];

// Helper to get random item from array
const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Generate a random date within the last year
const getRandomDate = () => {
    const start = new Date(2024, 0, 1);
    const end = new Date();
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString();
};

// Generate Mock Lawsuits
export const generateMockLawsuits = (count = 15) => {
    const lawsuits = [];

    for (let i = 0; i < count; i++) {
        const cnjBase = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
        const year = 2020 + Math.floor(Math.random() * 5);
        const cnj = `${cnjBase}-12.${year}.8.19.0001`; // Mock CNJ format

        const partyActive = getRandom(PARTIES);
        let partyPassive = getRandom(PARTIES);
        while (partyActive === partyPassive) {
            partyPassive = getRandom(PARTIES);
        }

        const stepsCount = Math.floor(Math.random() * 10) + 1;
        const steps = [];
        for (let j = 0; j < stepsCount; j++) {
            steps.push({
                step_id: Math.random().toString(36).substr(2, 8),
                step_date: getRandomDate(),
                content: getRandom(STEPS_CONTENT),
                step_type: 'mock_type'
            });
        }

        // Sort steps by date desc
        steps.sort((a, b) => new Date(b.step_date) - new Date(a.step_date));

        lawsuits.push({
            tracking_id: Math.random().toString(36).substr(2, 12),
            status: Math.random() > 0.8 ? 'paused' : 'active', // 20% paused
            search: {
                search_key: cnj,
                search_type: 'lawsuit_cnj'
            },
            response_data: {
                code: cnj,
                instance: 1,
                tribunal_acronym: getRandom(COURTS),
                county: 'VARA CÍVEL DA CAPITAL',
                state: 'RJ',
                distribution_date: getRandomDate(),
                last_step: steps[0],
                steps: steps,
                parties: [
                    {
                        side: 'Active',
                        name: partyActive,
                        person_type: 'AUTOR'
                    },
                    {
                        side: 'Passive',
                        name: partyPassive,
                        person_type: 'RÉU'
                    }
                ],
                amount: Math.random() * 50000 + 1000,
                subjects: [
                    { name: 'DIREITO CIVIL' },
                    { name: 'INDENIZAÇÃO POR DANO MORAL' }
                ],
                phase: getRandom(PHASES)
            },
            created_at: getRandomDate(),
            updated_at: new Date().toISOString()
        });
    }

    return lawsuits;
};

export const MOCK_USER = {
    name: 'Dr. Silva',
    email: 'silva@advocacia.com.br',
    plan: 'Premium',
    credits: 1500
};

export const MOCK_STATS = {
    total_monitored: 142,
    new_movements_24h: 12,
    publications_24h: 5,
    deadlines_upcoming: 3
};
