const z = require('zod');

//Esquema de validaciones
    const movieSchema = z.object({
        title: z.string({
            invalid_type_error: 'Movie title must be a string',
            required_error: 'Movie title is required.'
        }),
        year: z.number().int().min(1900).max(2027),
        director: z.string(),
        duration: z.number().int().positive(),
        rate: z.number().min(0).max(10).optional(),
        poster: z.string().url({
            message: 'Poster must be a valid URL'
        }),
        genre: z.array(
            z.enum(['Action', 'Adventure', 'Crime', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Romance', 'Sci-Fi', 'Thriller']),
            {
                invalid_type_error: 'Genre must be an array of strings',
                required_error: 'Genre is required.'
            }
        )
    });

    function validateMovie(object) {
        return movieSchema.safeParse(object);//safeParse devuelve un objeto con la propiedad success, que es un booleano que indica si la validacion fue exitosa o no, y en caso de ser exitosa, devuelve el objeto validado, y en caso de ser fallida, devuelve un objeto con los errores de validacion
    }

    function validatePartialMovie(object) {
        return movieSchema.partial().safeParse(object);//partial hace que todas las propiedades del esquema sean opcionales, lo que es util para validar objetos en los endpoints de actualizacion parcial (PATCH)
    }


    module.exports = {
        validateMovie, validatePartialMovie
    }