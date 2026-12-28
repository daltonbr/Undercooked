mergeInto(LibraryManager.library, {
    // Called from DataExport.DownloadFile (WebGL only).
    // Creates a text file in memory and clicks a temporary link, so the browser downloads it.
    DownloadTextFile: function (fileNamePtr, contentPtr) {
        var fileName = UTF8ToString(fileNamePtr);
        var content = UTF8ToString(contentPtr);

        var blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        var url = URL.createObjectURL(blob);

        var link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }
});
