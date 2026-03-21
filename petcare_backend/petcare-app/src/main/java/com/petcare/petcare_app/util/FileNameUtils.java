package com.petcare.petcare_app.util;

import org.springframework.util.StringUtils;

public final class FileNameUtils {

    private FileNameUtils() {
    }

    public static String sanitize(String originalFileName) {
        String cleaned = StringUtils.cleanPath(
                originalFileName == null ? "file" : originalFileName
        );

        if (cleaned.contains("..")) {
            throw new IllegalArgumentException("Invalid file name");
        }

        return cleaned.replace("\\", "_").replace("/", "_");
    }
}
