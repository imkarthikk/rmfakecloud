import React, { useState } from "react";
import Form from "react-bootstrap/Form";
import { Button, Modal } from "react-bootstrap";
import s from "./settings.module.scss";
import apiService from "../../services/api.service";


export default function IntegrationModal(params) {
  const { integration, onSave, headerText, onClose } = params;

  const [formErrors, setFormErrors] = useState({});
  const [integrationForm, setIntegrationForm] = useState({
    name: integration?.Name,
    provider: integration?.Provider,
    email: integration?.email,
    username: integration?.Username,
    password: integration?.Password,
    address: integration?.Address,
    activetransfers: integration?.ActiveTransfers,
    insecure: integration?.Insecure,
    accesstoken: integration?.Accesstoken,
    path: integration?.Path,
    endpoint: integration?.Endpoint,
  });

  function handleChange({ target }) {
    setIntegrationForm({ ...integrationForm, [target.name]: target.value });
  }

  function formIsValid() {
    const _errors = {};

    if (!integrationForm.name) _errors.error = "Name is required.";

    setFormErrors(_errors);

    return Object.keys(_errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formIsValid()) return;

    try {
      await apiService.updateintegration({
        id: integration.ID,
        name: integrationForm.name,
        provider: integrationForm.provider,
        username: integrationForm.username,
        password: integrationForm.password,
        address: integrationForm.address,
        activetransfers: integrationForm?.activetransfers,
        insecure: integrationForm.insecure,
        accesstoken: integrationForm.accesstoken,
        path: integrationForm.path,
        endpoint: integrationForm.endpoint,
      });
      onSave();
    } catch (e) {
      setFormErrors({ error: e.toString() });
    }
  }

  if (!integration) return null;
  return (
    <Form onSubmit={handleSubmit}>
      <Modal.Header closeButton>
        <Modal.Title className={s.modalTitle}>{headerText}</Modal.Title>
      </Modal.Header>
      <Modal.Body className={s.form}>
        {formErrors.error && <div className={s.formError} role="alert">{formErrors.error}</div>}

        <Form.Label>ID</Form.Label>
        <Form.Control
          placeholder=""
          value={integration.ID}
          disabled
        />

        <Form.Label>Provider</Form.Label>
        <Form.Select
          name="provider"
          value={integrationForm.provider}
          onChange={handleChange}
        >
          <option value="localfs">Directory in file system</option>
          <option value="webdav">WebDAV</option>
          <option value="ftp">FTP</option>
          <option value="dropbox">Dropbox</option>
          <option value="webhook">Messaging webhook</option>
          <option value="ics">ICS Calendar</option>
        </Form.Select>

        <Form.Label>Name</Form.Label>
        <Form.Control
          placeholder="Integration name"
          value={integrationForm.name}
          name="name"
          onChange={handleChange}
        />

        {(integrationForm.provider === "webdav" || integrationForm.provider === "ftp") && (
          <>
            <Form.Label>Address</Form.Label>
            <Form.Control
             placeholder="Server URL"
             value={integrationForm.address}
              name="address"
              onChange={handleChange}
            />
          </>
        )}
        {(integrationForm.provider === "webdav" || integrationForm.provider === "ftp") && (
          <>
            <Form.Label>Username</Form.Label>
            <Form.Control
             placeholder="Username"
             value={integrationForm.username}
              name="username"
              onChange={handleChange}
            />
          </>
        )}
        {(integrationForm.provider === "webdav" || integrationForm.provider === "ftp") && (
          <>
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
             placeholder="Password"
             value={integrationForm.password}
              name="password"
              onChange={handleChange}
            />
          </>
        )}

        {integrationForm.provider === "ftp" && (
          <Form.Check
            name="activetransfers"
            checked={integrationForm.activetransfers}
            onChange={({ target }) => setIntegrationForm({ ...integrationForm, [target.name]: target.checked })}
            label="Use active transfers"
          />
        )}

        {integrationForm.provider === "ics" && (
          <>
            <Form.Label>ICS URL</Form.Label>
            <Form.Control
             placeholder="https://example.com/calendar.ics"
             value={integrationForm.address}
              name="address"
              onChange={handleChange}
            />
            <Form.Check
              name="insecure"
              checked={integrationForm.insecure}
              onChange={({ target }) => setIntegrationForm({ ...integrationForm, [target.name]: target.checked })}
              label="Ignore TLS certificate errors"
            />
          </>
        )}

        {integrationForm.provider === "localfs" && (
          <>
            <Form.Label>Path</Form.Label>
            <Form.Control
             placeholder="Path"
             value={integrationForm.path}
              name="path"
              onChange={handleChange}
            />
          </>
        )}

        {integrationForm.provider === "dropbox" && (
          <>
            <Form.Label>Access token</Form.Label>
            <Form.Control
             placeholder="Access token"
             value={integrationForm.accesstoken}
              name="accesstoken"
              onChange={handleChange}
            />
          </>
        )}

        {integrationForm.provider === "webhook" && (
          <>
            <Form.Label>Endpoint</Form.Label>
            <Form.Control
             placeholder="https://automation.domain.tld/webhook/0123-456789-abc"
             value={integrationForm.endpoint}
              name="endpoint"
              onChange={handleChange}
            />
          </>
        )}
      </Modal.Body>
      <Modal.Footer className={s.footer}>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit">Save</Button>
      </Modal.Footer>
    </Form>
  );
}
