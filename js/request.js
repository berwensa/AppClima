const key = '21f4d085e42f8a1bdf5f8d72f986cc48';

// const baseURL = 'http://api.lopenweathermap.org/data/2.5/weather?q=Lagos&appid=21f4d085e42f8a1bdf5f8d72f986cc48';

// fetch(baseURL)
//     .then((data) => { console.log('response', data.json()) })
//     .catch((error) => {
//         console.log(error);
//     });

const requestCity = async (city) => {
    const baseURL = 'https://api.openweathermap.org/data/2.5/weather'
    const query = `?q=${city}&appid=${key}`;

    //make fetch call (promise call)
    const response = await fetch(baseURL + query);

    //promise data
    const data = await response.json();
    return data;

}
