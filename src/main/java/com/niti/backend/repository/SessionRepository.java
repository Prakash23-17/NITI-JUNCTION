package com.niti.backend.repository;


import com.niti.backend.model.SessionDoc;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface SessionRepository extends MongoRepository<SessionDoc, String> {

    Optional<SessionDoc> findBySessionId(String sessionId);

    void deleteBySessionId(String sessionId);
}

