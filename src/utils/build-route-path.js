

export function buildRoutePath(path) {
    const routeParametersRegex = /:([a-zA-Z]+)/g; // procurando tudo que começa com : e tenha letras de a-z ou A-Z e se repete mais de uma vez
    const pathWithParams = path.replaceAll(routeParametersRegex, '(?<$1>[a-zA-Z0-9\-_]+)'); // substituindo os parametros por expressões regulares para capturar os valores dos parametros
    const pathRegex = new RegExp(`^${pathWithParams}(?<query>\\?(.*))?$`); // criando uma expressão regular para comparar a url da requisição com a rota definida

    return pathRegex;
}