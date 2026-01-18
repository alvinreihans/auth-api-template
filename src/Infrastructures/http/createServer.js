import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import ClientError from '../../Commons/exceptions/ClientError.js';
import DomainErrorTranslator from '../../Commons/exceptions/DomainErrorTranslator.js';
import users from '../../Interfaces/http/api/users/index.js';
import authentications from '../../Interfaces/http/api/authentications/index.js';

const createServer = async (container) => {
  const app = express();

  app.use(helmet());
  app.use(cors());

  // Middleware for parsing JSON
  app.use(express.json());

  // Register routes
  app.use('/users', users(container));
  app.use('/authentications', authentications(container));

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      status: 'fail',
      message: 'Route not found',
    });
  });

  // // Global error handler versi copilot
  // app.use((error, req, res, next) => {
  //   // bila response tersebut error, tangani sesuai kebutuhan
  //   if (error instanceof Error) {
  //     const translatedError = DomainErrorTranslator.translate(error);

  //     // penanganan client error secara internal.
  //     if (translatedError instanceof ClientError) {
  //       return res.status(translatedError.statusCode).json({
  //         status: 'fail',
  //         message: translatedError.message,
  //       });
  //     }

  //     // penanganan server error sesuai kebutuhan
  //     return res.status(500).json({
  //       status: 'error',
  //       message: 'terjadi kegagalan pada server kami',
  //     });
  //   } else {
  //     // If error is not an Error instance, treat as server error
  //     return res.status(500).json({
  //       status: 'error',
  //       message: 'terjadi kegagalan pada server kami',
  //     });
  //   }
  // });

  // Global error handler versi chatgpt
  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    const translatedError = DomainErrorTranslator.translate(error);

    if (translatedError instanceof ClientError) {
      return res.status(translatedError.statusCode).json({
        status: 'fail',
        message: translatedError.message,
      });
    }

    return res.status(500).json({
      status: 'error',
      message: 'terjadi kegagalan pada server kami',
    });
  });

  return app;
};

export default createServer;
