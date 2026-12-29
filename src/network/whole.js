// Every file of a build is stamped with that build's name (build.js), and so is the page. Files of two builds
// must never run together: an old page with new scripts could write a wrong save. The local server's files carry no stamp.
export function whole(page = globalThis.rome, files = globalThis.romeFiles) {
  return !files?.size || [...files].every((build) => build === page?.build)
}
