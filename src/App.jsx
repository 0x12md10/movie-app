 import { useEffect, useState } from "react";
import hero from "./assets/hero.png";
import Search from "./components/Search";
import Spinner from "./components/Spinner";
import MovieCard from "./components/MovieCard";
import { useDebounce } from "react-use";
import { getTrendingMovies, updateSearchCount } from "./appwrite";


const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const API_OPTIONS = {
  method : "GET",
  headers : {
    accept : "application/json",
    Authorization : `Bearer ${API_KEY}`
  }
   
}


function App() {

  const [searchTerm , setSearchTerm] = useState("");
  const [errorMessage , setErrorMessage] = useState("");
  const [movieList , setMovieList] = useState([]);
  const [isLoading , setIsLoading] = useState(false);
  const [debouncedSearchTerm , setDebouncedSearchTerm] = useState("")
  const [trendingMovies , setTrendingMovies] = useState([])


  useDebounce(()=> setDebouncedSearchTerm(searchTerm) , 500 , [searchTerm])


  const loadTrendingMovies = async ()=> {

    try {
        const movies = await getTrendingMovies();
        setTrendingMovies(movies);
    } catch (error) {
      console.error(error)
    }
  }

  const fetchMovies = async (query)=> {

    try {
      setIsLoading(true);
      setErrorMessage("");
      const endpoint = query ? `${API_BASE_URL}/search/movie?query=${encodeURI(query)}`
      : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
      const response = await fetch(endpoint,API_OPTIONS);

      if(!response.ok) {
        throw new Error("Failed to fetch movies");
      }
      const data = await response.json();
      if(data.Response === "False") {
        setErrorMessage(data.Error || "Failed to fetch movies.");
        setMovieList([]);
        return;
      }

      setMovieList(data.results || []);
      if (query && data.results.length > 0) {
        await updateSearchCount(query , data.results[0]);
      }
    } catch (error) {
        console.error("Error fetching Movies " , error);
        setErrorMessage("Error fetching movies, Please try again later.")
    }
    finally{
      setIsLoading(false);
    }
  }

  useEffect(()=>{
    fetchMovies(debouncedSearchTerm)
  } , [debouncedSearchTerm]);

  useEffect(()=> {
    loadTrendingMovies()
  },[])

  return (
    <main>
      <div className="pattern" />
      
      <div className="wrapper">
        <header>
          <img src={hero} alt="Hero Banner" />
          <h1>Find <span className="text-gradient">Movies</span> You'll Enjoy Without Hassle.</h1>
        </header>


        <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
        {/* ----------- */}
       

        {
          
          trendingMovies.length > 0 && (
            <section className="trending">
              <h2>Trending Movies</h2>
              <ul>
              {
                trendingMovies.map((movie,index) => (
                  <li key={movie.$id}>
                    <p>{index+1}</p>
                    <img src={movie.poster_url} alt={movie.title} />
                  </li>
                ) )
              }
              </ul>
            </section>
          )
        }

        <section className="all-movies">
          <h2 >All Movies</h2>

          {
            isLoading ? (
              <Spinner/>
            ) : errorMessage ? (
              <p className="text-red-500">{errorMessage}</p>
            ) : (
              <ul>
                {
                  movieList.map((movie)=> (
                    <MovieCard key={movie.id} movie={movie}/>
                  ) )
                }
              </ul>
            )
          }

          {errorMessage && <p className="error-message">{errorMessage}</p>}
        </section>
      </div>
    </main>
  )
}

export default App
