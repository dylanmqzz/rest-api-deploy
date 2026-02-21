//REST: Representational State Transfer es una arquitectura de software para sistemas distribuidos, como aplicaciones web. REST se basa en principios como la separación de cliente y servidor, la comunicación sin estado y el uso de recursos identificados por URLs. En REST, los recursos se representan mediante formatos como JSON o XML, y las operaciones se realizan a través de métodos HTTP como GET, POST, PUT y DELETE. REST es ampliamente utilizado para construir APIs web debido a su simplicidad y escalabilidad.

const express = require('express');
const crypto = require('node:crypto')
const movies = require('./movies.json');
const cors = require('cors');
const { validateMovie, validatePartialMovie } = require('./movies.js');

const app = express();
app.use(express.json()); 
app.use(cors({
  origin: (origin, callback) => {
    const ACCEPTED_ORIGINS = [
      'http://localhost:8080',
      'http://localhost:1234',
      'https://movies.com',
      'https://midu.dev'
      'http://localhost:5173',
    'http://localhost:1234',
    'https://movies.com',
    'http://127.0.0.1:5500/Curso__Node-js/clase-3/web/'
    ]

    if (ACCEPTED_ORIGINS.includes(origin)) {
      return callback(null, true)
    }

    if (!origin) {
      return callback(null, true)
    }

    return callback(new Error('Not allowed by CORS'))
  }
}))
app.disable('x-powered-by');

//Todos los recursos que sean MOVIES se identifican con /movies
//ENDPOINTS --> /movies: son los recursos, y el verbo HTTP (GET, POST, PUT, DELETE) es la acción que se realiza sobre ese recurso
app.get('/movies', (req, res) => {
    //CORS: Cross-Origin Resource Sharing, es un mecanismo de seguridad que permite o restringe el acceso a recursos en un servidor desde un dominio diferente al del servidor. En este caso, se permite el acceso a los recursos de este servidor desde cualquier dominio, lo que es útil para permitir que aplicaciones web alojadas en diferentes dominios puedan consumir esta API.
    const {genre} = req.query;
    if(genre) {
        const filteredMovies = movies.filter(movie => movie.genre.some(g => g.toLowerCase() === genre.toLowerCase())
        )
        return res.json(filteredMovies)
    }
    res.json(movies)
    
});

app.get('/movies/:id', (req, res) => {//path-to-regexp
    const { id } = req.params;
    const movie = movies.find(movie => movie.id === id);
    if(movie) return res.json(movie);
    res.status(404).json({ message: 'Movie not found' });
});

app.post('/movies', (req, res) => {
    const result = validateMovie(req.body);

    if(result.error) {
        //422 Unprocessable Entity
        return res.status(400).json({error: JSON.parse(result.error.message)});
    }
    //Rehacer en bbdd, no es buena practica guardar el estado de la aplicacion en memoria, porque se pierde al reiniciar el servidor, y no es escalable, porque no se puede compartir el estado entre diferentes instancias del servidor
    const newMovie = {
        id: crypto.randomUUID(), //uuid v4
        ...result.data
    }
    //Esto no seria REST, porque estamos guardadno el estado de la aplicacion en memoria
    movies.push(newMovie);

    res.status(201).json(newMovie)// actualizar cache del cliente
})


app.patch('/movies/:id', (req, res) => {
    const result = validatePartialMovie(req.body);

    if(!result.success) {
        return res.status(400).json({error: JSON.parse(result.error.message)});
    }

    const { id } = req.params;
    const movieIndex = movies.findIndex(movie => movie.id === id);
    
    if(movieIndex === -1) return res.status(404).json({ message: 'Movie not found' });

    const updateMovie = {
        ...movies[movieIndex],
        ...result.data
    }
    movies[movieIndex] = updateMovie;

    res.json(updateMovie);
})

app.delete('/movies/:id', (req, res) => {
    const { id } = req.params;
    const movieIndex = movies.findIndex(movie => movie.id === id);
    
    if(movieIndex === -1) return res.status(404).json({ message: 'Movie not found' });
    movies.splice(movieIndex, 1);
    return res.json({ message: 'Movie deleted successfully' });
});

app.options('/movies/:id', (req, res) => {
    const origin = req.header('origin');
    if(ACCEPTED_ORIGINS.includes(origin) || !origin) {
        res.header('Access-Control-Allow-Origin', origin || '*');
        res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    }
    res.send();
});

const PORT = process.env.PORT ?? 1234;

app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto http://localhost:${PORT}`);
});