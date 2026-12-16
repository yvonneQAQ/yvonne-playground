# SPEKANA Web

The site builder bundles the Spectrogram and MIR views at `/audio-tools/spekana/web/`. Run `python3 build.py` from the website root. The page includes the same Movement I excerpt as the performance page. It decodes recordings locally and analyzes up to 60 seconds.

## Analysis module

The WebAssembly module uses analysis code from [SPEKANA 2.0.0](https://github.com/yvonneQAQ/spekana-audio-plugin/tree/b5b5c861c88e23c2f236c021a2b8b6fbd33a69df). The browser adapter is in `github-core/bridge.cpp.in`. See the [module license](github-core/LICENSE). The recording is separate from the code.

The website uses the compiled `github-core/core.wasm`. To rebuild the module, install Zig 0.13.0 and run these commands from the website root with a separate checkout of the plug-in at the pinned commit.

```sh
python3 spekana-web/github-core/compile.py /path/to/spekana-audio-plugin
python3 build.py
```

The compiler script checks the commit and reads the original C++ sections directly from Git. The browser decodes to 44.1 kHz and samples the MIR curves at 30 frames per second. MIDI CC and CSV exports use the same measurements.
