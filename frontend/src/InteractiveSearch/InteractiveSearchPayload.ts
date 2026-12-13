interface MovieSearchPayload {
  movieId: number;
  indexerIds?: number[];
}

type InteractiveSearchPayload = MovieSearchPayload;

export default InteractiveSearchPayload;
