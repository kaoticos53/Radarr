interface MovieSearchPayload {
  movieId: number;
  indexerIds?: number[];
  includeHidden?: boolean;
}

type InteractiveSearchPayload = MovieSearchPayload;

export default InteractiveSearchPayload;
