---
title: A profile photo that does not reveal where it was taken
project: clinica-dental
summary: Uploading a photo looks trivial until you think about what the file carries inside and who gets to see it.
result: Every photo is rebuilt on the server without metadata. One test starts from a JPEG with GPS coordinates and checks that the result does not keep them, and another walks through who can see whose photo.
tags: [Laravel, Security, Privacy, Vue]
order: 25
---

## Context

On the appointment platform, every user can upload a photo from their profile. The dentist's photo is shown to patients when they choose who to book with.

## Problem

A photo taken with a phone carries metadata, which can include the GPS coordinates of the place. Serving the file as it arrives means publishing them. On top of that, a file uploaded by a user is content the application does not control, and one patient's photo must not be visible to another patient.

## Diagnosis

Validating the file is not enough, because a valid JPEG can carry GPS data. The safe option is never to keep the original file.

Visibility had a similar issue. Answering "forbidden" when someone asks for another user's photo already confirms that the user exists.

## Solution

- The server rebuilds the image from its pixels and stores it as a 512 × 512 WebP. That drops EXIF and GPS. Before that, it applies the rotation the metadata indicated.
- Only JPG, PNG or WebP are accepted, at least 128 × 128 and at most 2 MB. SVG is rejected.
- Photos go to a private disk and are served through an authorized route. Each user sees their own, staff see those of their clinic, and patients see staff photos but not other patients'.
- A denial answers 404, so it does not confirm that the user exists.
- Cropping in the browser sends an 800 px JPEG, so a phone photo does not hit the 2 MB limit.
- While support is impersonating a user, the photo controls are not shown.

## Result

Thirteen new tests cover the EXIF-free conversion starting from a JPEG with GPS, the rejections, the matrix of who sees which photo, and impersonation. Photos were added to the daily backup, encrypted the same way as the database.
