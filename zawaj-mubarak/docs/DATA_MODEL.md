# نموذج البيانات المقترح — MongoDB

> فصل بيانات الهوية والاتصال عن بيانات العرض إلزامي. لا تُرسل الوثائق الخاصة أو أرقام الهواتف إلى واجهات البحث.

## Collections
- `users`: phone (مشفّر/مقيد الوصول)، role، phoneVerifiedAt، birthDate، status، createdAt.
- `profiles`: ownerUserId، subjectType، displayFields، privateFieldsRef، publicationStatus، visibility، approvedBy، approvedAt.
- `consents`: profileId، subjectUserId، consentType، granted، version، timestamp، ipHash، revokedAt.
- `introductions`: requesterProfileId، targetProfileId، status، createdAt، respondedAt.
- `conversations`: introductionId، activationPaymentId، status، participants.
- `messages`: conversationId، senderUserId، body، createdAt، moderationStatus.
- `payments`: userId، purpose، amountEgp، currency، provider، providerReference، status، paidAt.
- `reports`: reporterUserId، targetType، targetId، reason، status، resolution.
- `audit_logs`: actorId، action، resourceType، resourceId، timestamp، metadata.

## فهارس مقترحة
- users.phone unique (بعد التطبيع والتشفير/استخدام blind index).
- profiles: publicationStatus + visibility + displayFields.location.
- introductions: requesterProfileId + targetProfileId + status.
- messages: conversationId + createdAt.
- audit_logs: resourceType + resourceId + timestamp.

## ضوابط
- لا تخزن OTP كنص صريح.
- لا تخزن بيانات الدفع الحساسة؛ استخدم مرجع مزود الدفع.
- لا تضع phone أو privateFields في projection لنتائج البحث.
- كل وصول إداري للبيانات الخاصة يسجل في audit_logs.
- ضع TTL للرموز المؤقتة وسياسة حذف/احتفاظ موثقة.
