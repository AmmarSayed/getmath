def f(x):
    return 4200 + 50 * (x - 200)

def g(x):
    return 50 * x - 5800

for x in [181, 186, 195, 193, 190]:
    print(x, f(x), g(x))
