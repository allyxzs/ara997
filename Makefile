.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara997 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara997 demo

grafico:
	./bin/ara997 grafico assets/grafico.svg

serve:
	./bin/ara997 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara997 grafico /tmp/ara997-grafico-check.svg
	diff assets/grafico.svg /tmp/ara997-grafico-check.svg
	./bin/ara997 demo > /dev/null
	./bin/ara997 arquivar exemplo/arquivo.json > /dev/null

clean:
	rm -rf node_modules dist
