import { Client, ID, Query, TablesDB } from "appwrite"

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID 

const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID

const TABLE_ID = import.meta.env.VITE_APPWRITE_TABLE_ID 


const client = new Client().setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT).setProject(PROJECT_ID)

const database = new TablesDB(client);


export const updateSearchCount = async(searchTerm ,movie) => {
    // 1.check if a searchterm already exists
    try {
        const result = await database.listRows(
            {
            databaseId: DATABASE_ID,
            tableId: TABLE_ID,
            queries: [
                Query.equal('searchTerm', searchTerm)
            ]
        });

 // 2.if it doesnt update search count
    if (result.rows.length > 0 ) {
        const row = result.rows[0];

        await database.updateRow(
            {databaseId : DATABASE_ID,
            tableId : TABLE_ID,
            rowId : row.$id,
            data : {
                count : row.count+1
            }
        })
       
    // 3.if no search term found create and mew one with count as 1
    } else {
        await database.createRow({
    databaseId: DATABASE_ID,
    tableId: TABLE_ID,
    rowId: ID.unique(),
    data: {
        searchTerm : searchTerm,
        count : 1,
        movie_id : movie.id,
        poster_url : `https://image.tmdb.org/t/p/w500${movie.poster_path}`


    }
});

    }
    } catch (error) {
        console.error(error)
    }
    

}


export const getTrendingMovies = async ()=> {

    try {
            const results = await database.listRows({
        databaseId : DATABASE_ID,
        tableId : TABLE_ID,
        queries : [
            Query.limit(5),
            Query.orderDesc("count")
        ]
    })

    return results.rows;
    } catch (error) {
        console.error(error)
    }
    
}