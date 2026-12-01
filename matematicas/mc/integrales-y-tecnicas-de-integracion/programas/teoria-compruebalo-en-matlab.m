% Compruébalo en MATLAB: los bloques de la teoría, en orden
% Del artículo «Integrales y técnicas de integración — teoría con la velocidad del móvil, cambios de variable, partes con ALPES y fracciones que se separan (y la x suelta que se me quedó dentro)»
% https://sergiolearns.com/integrales-y-tecnicas-de-integracion/
syms x
syms t
v = 6 - 6*exp(-t/5);
s = int(v, t)
s0 = subs(s, t, 0)
s = s - s0
d10 = double(subs(s, t, 10))

syms x
F = int((3*x + 2)/sqrt(x - 1), x)

int(x*exp(2*x), x)
int(log(x), x)
int(x^2*cos(x), x)

int((x + 5)/(x^2 + x - 2), x)
int((3*x + 1)/(x - 1)^2, x)
int((2*x + 3)/(x^2 + 9), x)

int(sin(x)^2, x)
H = -cos(x) + cos(x)^3/3;
dH = double(subs(diff(H, x), x, 1))
f1 = double(sin(1)^3)

syms x
inmediata = int((2*x + 1)^5, x)
cambio = int(x*sqrt(x^2 + 1), x)
partes = int(x*exp(2*x), x)
racional = int((x + 5)/(x^2 + x - 2), x)
trigo = int(cos(x)^2, x)
comprueba = diff(x^2*sin(x) + 2*x*cos(x) - 2*sin(x), x)
