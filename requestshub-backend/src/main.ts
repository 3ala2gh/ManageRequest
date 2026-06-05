import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import express from 'express';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:5173';

    app.setGlobalPrefix('api');
    app.set('trust proxy', 1);

    app.enableCors({
        origin: true,
        credentials: true,
        methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    });

    app.useGlobalPipes(
        new ValidationPipe({
            transform: true,
        }),
    );
    app.use(cookieParser());
    app.use('/Uploads', express.static(join(process.cwd(), 'Uploads')));

    const config = new DocumentBuilder()
        .setTitle('NestJS Template')
        .setDescription('Hello')
        .setVersion('1.0')
        .build();
    const documentFactory = () => SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('swagger', app, documentFactory);
    SwaggerModule.setup('api/swagger', app, documentFactory);
    console.log(` process.env.PORT: ${process.env.PORT}`);
    const port = process.env.PORT ?? 3000;
    await app.listen(port);
    console.log(`API running at http://localhost:${port}/api`);
    console.log(`Swagger running at http://localhost:${port}/swagger`);
    console.log(`Swagger running at http://localhost:${port}/api/swagger`);
}
bootstrap();
