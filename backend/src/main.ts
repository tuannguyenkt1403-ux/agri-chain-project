import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Mở cấu hình CORS để React có thể truy cập
  app.enableCors({
    origin: 'http://localhost:5173', // Cổng của Vite/React
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  await app.listen(3000);
  console.log('Backend đang chạy tại: http://localhost:3000');
}
bootstrap();