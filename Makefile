.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara829 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara829 demo

grafico:
	./bin/ara829 grafico > assets/grafico.svg

serve:
	./bin/ara829 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara829 grafico > /tmp/ara829-grafico-check.svg
	diff assets/grafico.svg /tmp/ara829-grafico-check.svg
	./bin/ara829 catalogo > /tmp/ara829-catalogo-check.md
	diff exemplo/catalogo.md /tmp/ara829-catalogo-check.md
	./bin/ara829 demo > /dev/null

clean:
	rm -rf node_modules dist
