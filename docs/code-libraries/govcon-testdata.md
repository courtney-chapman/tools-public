# GovCon Test Data: Python setup

GovCon Test Data creates fictional, connected contractor records on your computer. It does not need an account, a server, or a runtime package dependency. You need Python 3.11 or newer.

## Download and install on macOS

1. In Terminal, check Python: `python3.11 --version`. If that command is unavailable, install Python 3.11 or newer first.
2. Open the [GovCon Test Data v1.0.0 release](https://github.com/courtney-chapman/tools-public/releases/tag/govcon-testdata-v1.0.0). Under **Assets**, download `govcon_testdata-1.0.0-py3-none-any.whl` to your Downloads folder.
3. Create a separate Python environment:

   ```sh
   python3.11 -m venv ~/govcon-testdata-venv
   ```

4. Install the wheel you downloaded:

   ```sh
   ~/govcon-testdata-venv/bin/python -m pip install ~/Downloads/govcon_testdata-1.0.0-py3-none-any.whl
   ```

5. Generate a small example:

   ```sh
   ~/govcon-testdata-venv/bin/govcon-testdata generate --seed 42 --assets 20 --purchase-orders 5 --formats json --output ~/govcon-example-01
   ```

6. Check that it is internally consistent:

   ```sh
   ~/govcon-testdata-venv/bin/govcon-testdata validate ~/govcon-example-01
   ```

   A successful validation prints `[]`. The generated files are in `~/govcon-example-01`. Use a new output folder for another run; the tool will not overwrite an existing one.

This release has been tested on macOS with Python 3.11 and 3.13. If you have Python 3.13, replace `python3.11` in the first and third steps with `python3.13`. The remaining commands use the environment you created.

## Remove the example

When you are finished, delete `govcon-example-01` from your home folder. To uninstall the package and its isolated environment, delete `govcon-testdata-venv` from your home folder. These steps remove only the folders you created above; keep any generated files you want to retain first.

## Download formats

Install the `.whl` file from the release. GitHub’s automatic **Source code (zip)** and **Source code (tar.gz)** links contain the shared tools website repository and are not Python installers.

## Data size and rights

The small example makes 20 assets and 5 purchase orders. A representative run uses 1,000 assets and 100 purchase orders. The generator limits requests to 10,000 assets and 500 purchase orders; optional HTML documents are limited to 20 files and 1 MB total. It creates one file per data table, not one file per asset.

The software uses the [PolyForm Noncommercial License 1.0.0](https://github.com/polyformproject/polyform-licenses/blob/1.0.0/PolyForm-Noncommercial-1.0.0.md). [Contact Courtney](https://courtney-chapman.github.io/tools-public/) for commercial use of the generator. You may use, copy, modify, and share the fictional files it generates for any purpose, including commercial purposes. This permission for generated files does not grant commercial use of the generator.

The data and documents are fictional. Passing validation shows consistency with this simulation; it does not establish regulatory compliance.
