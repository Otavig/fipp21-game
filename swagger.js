import swaggerAutogen from 'swagger-autogen';
import doc from './src/swagger.js';

const outputFile = './src/swagger-output.json';
const routes = ['./src/app.js'];
const result = await swaggerAutogen({ openapi: '3.0.3' })(outputFile, routes, doc);
if (!result?.success) throw new Error('Não foi possível gerar o Swagger.');
