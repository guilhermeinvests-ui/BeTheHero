const request = require('supertest');
const app = require('../../src/app');
const connection = require('../../src/database/connection');

async function createOng(email = 'contato@apad.com.br') {
    const response = await request(app)
        .post('/ongs')
        .send({
            name: 'APAD',
            email,
            whatsapp: '35999999999',
            city: 'Lavras',
            uf: 'MG',
        });

    return response.body.id;
}

async function createIncident(ongId, title = 'Caso 1') {
    const response = await request(app)
        .post('/incidents')
        .set('Authorization', ongId)
        .send({
            title,
            description: 'Detalhes do caso',
            value: 120,
        });

    return response;
}

describe('Session, incidents and profile', () => {

    beforeEach(async () => {
        await connection.migrate.rollback();
        await connection.migrate.latest();
    });

    afterAll(async () => {
        await connection.destroy();
    });

    it('should be able to log in with an existing ONG id', async () => {
        const ongId = await createOng();

        const response = await request(app)
            .post('/sessions')
            .send({ id: ongId });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('name', 'APAD');
    });

    it('should not be able to log in with an unknown ONG id', async () => {
        const response = await request(app)
            .post('/sessions')
            .send({ id: 'naoexiste' });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('error');
    });

    it('should be able to create an incident', async () => {
        const ongId = await createOng();

        const response = await createIncident(ongId);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('id');
        expect(typeof response.body.id).toBe('number');
    });

    it('should list incidents with pagination and X-Total-Count', async () => {
        const ongId = await createOng();

        for (let i = 1; i <= 6; i++) {
            await createIncident(ongId, `Caso ${i}`);
        }

        const firstPage = await request(app).get('/incidents');
        expect(firstPage.status).toBe(200);
        expect(firstPage.headers['x-total-count']).toBe('6');
        expect(firstPage.body.incidents).toHaveLength(5);
        expect(firstPage.body.incidents[0]).toHaveProperty('name', 'APAD');

        const secondPage = await request(app).get('/incidents?page=2');
        expect(secondPage.status).toBe(200);
        expect(secondPage.headers['x-total-count']).toBe('6');
        expect(secondPage.body.incidents).toHaveLength(1);
    });

    it('should list only the logged ONG incidents in the profile', async () => {
        const ongId = await createOng();
        const otherOngId = await createOng('outra@ong.com.br');

        await createIncident(ongId, 'Meu caso');
        await createIncident(otherOngId, 'Caso de outra ONG');

        const response = await request(app)
            .get('/profile')
            .set('Authorization', ongId);

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0]).toHaveProperty('title', 'Meu caso');
    });

    it('should be able to delete its own incident', async () => {
        const ongId = await createOng();
        const created = await createIncident(ongId);

        const response = await request(app)
            .delete(`/incidents/${created.body.id}`)
            .set('Authorization', ongId);

        expect(response.status).toBe(204);
    });

    it('should not be able to delete another ONG incident', async () => {
        const ongId = await createOng();
        const otherOngId = await createOng('outra@ong.com.br');
        const created = await createIncident(ongId);

        const response = await request(app)
            .delete(`/incidents/${created.body.id}`)
            .set('Authorization', otherOngId);

        expect(response.status).toBe(401);
    });

    it('should return 404 when deleting a missing incident', async () => {
        const ongId = await createOng();

        const response = await request(app)
            .delete('/incidents/999999')
            .set('Authorization', ongId);

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('error');
    });

    it('should reject an incident with missing fields', async () => {
        const ongId = await createOng();

        const response = await request(app)
            .post('/incidents')
            .set('Authorization', ongId)
            .send({ title: 'Sem descricao nem valor' });

        expect(response.status).toBe(400);
    });

    it('should reject an ONG with an invalid email', async () => {
        const response = await request(app)
            .post('/ongs')
            .send({
                name: 'APAD',
                email: 'not-an-email',
                whatsapp: '35999999999',
                city: 'Lavras',
                uf: 'MG',
            });

        expect(response.status).toBe(400);
    });
});
