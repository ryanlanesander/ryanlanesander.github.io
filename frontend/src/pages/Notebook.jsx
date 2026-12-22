import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Flex, chakra } from '@chakra-ui/react';
import { useAuth } from '../context/AuthContext';

const MONO = `ui-monospace, 'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace`;
const BG = '#0c0c0c';
const INK = '#d4d4d4';
const DIM = '#8a8a8a';
const LINE = '#262626';
const GREEN = '#7fd37f';
const RED = '#ff8080';

const AUTOSAVE_MS = 1000;
const BLANK = { id: null, version: 0, saved: '' };

function Cmd({ children, ...rest }) {
  return (
    <chakra.button
      type="button"
      color={DIM}
      _hover={{ color: INK }}
      _focusVisible={{ outline: `1px solid ${GREEN}`, outlineOffset: '2px' }}
      {...rest}
    >
      {children}
    </chakra.button>
  );
}

export default function Notebook() {
  const { user, getToken } = useAuth();
  const [notes, setNotes] = useState(null); // null while loading
  const [openId, setOpenId] = useState(null); // null for a note not saved yet
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState(null); // { message, code }
  const [confirming, setConfirming] = useState(false);

  // The open note as last saved, plus the live text. Kept in refs so autosave
  // always sees current values, including after the page unmounts.
  const docRef = useRef({ ...BLANK });
  const textRef = useRef('');
  const savingRef = useRef(null);
  const busyRef = useRef(false);
  const editorRef = useRef(null);

  const api = useCallback(async (path, { method = 'GET', body, keepalive } = {}) => {
    let res;
    try {
      res = await fetch(`/api/notes${path}`, {
        method,
        keepalive,
        headers: {
          Authorization: `Bearer ${getToken()}`,
          ...(body && { 'Content-Type': 'application/json' }),
        },
        body: body && JSON.stringify(body),
      });
    } catch {
      throw Object.assign(new Error('cannot reach the site'), { code: 0 });
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw Object.assign(new Error(data.error || `server error ${res.status}`), { code: res.status });
    }
    return data;
  }, [getToken]);

  const show = useCallback((doc, content) => {
    docRef.current = doc;
    textRef.current = content;
    setOpenId(doc.id);
    setText(content);
    setConfirming(false);
    setError(null);
    setStatus('');
  }, []);

  const isDirty = () => textRef.current !== docRef.current.saved;

  // Saves until the stored note matches the editor. Only one save runs at a
  // time; callers during a save share it. Resolves to false if a save failed.
  const save = useCallback(({ keepalive } = {}) => {
    if (savingRef.current) return savingRef.current;
    if (!isDirty()) return Promise.resolve(true);
    const run = async () => {
      setStatus('saving...');
      try {
        while (isDirty()) {
          const doc = docRef.current;
          const content = textRef.current;
          const { note } = doc.id
            ? await api(`/${doc.id}`, { method: 'PUT', body: { content, version: doc.version }, keepalive })
            : await api('', { method: 'POST', body: { content }, keepalive });
          docRef.current = { id: note.id, version: note.version, saved: content };
          setOpenId(note.id);
          setNotes((list) => [note, ...(list || []).filter((n) => n.id !== note.id)]);
        }
        setStatus('saved');
        setError(null);
        return true;
      } catch (err) {
        setStatus('not saved');
        setError({ message: err.message, code: err.code });
        return false;
      } finally {
        savingRef.current = null;
      }
    };
    savingRef.current = run();
    return savingRef.current;
  }, [api]);

  const load = useCallback(async () => {
    try {
      const { notes: list } = await api('');
      setNotes(list);
      setError(null);
    } catch (err) {
      setError({ message: err.message, code: err.code });
    }
  }, [api]);

  useEffect(() => { load(); }, [load]);

  // Autosave once typing pauses.
  useEffect(() => {
    if (!isDirty()) return undefined;
    const timer = setTimeout(save, AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [text, save]);

  // Ctrl/Cmd+S, and don't lose the last keystrokes when leaving.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save();
      }
    };
    const onLeave = (e) => {
      if (!isDirty()) return;
      save({ keepalive: true });
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', onLeave);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeunload', onLeave);
      save({ keepalive: true });
    };
  }, [save]);

  // Runs one switch/delete at a time, so quick clicks can't mix two notes up.
  const exclusive = async (fn) => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      await fn();
    } catch (err) {
      setError({ message: err.message, code: err.code });
    } finally {
      busyRef.current = false;
    }
  };

  const openNote = (id) => exclusive(async () => {
    if (id === docRef.current.id || !(await save())) return;
    const { note } = await api(`/${id}`);
    // Keep anything typed while the note was loading.
    if (!(await save())) return;
    show({ id: note.id, version: note.version, saved: note.content }, note.content);
    editorRef.current?.focus();
  });

  const newNote = () => exclusive(async () => {
    if (!(await save())) return;
    show({ ...BLANK }, '');
    editorRef.current?.focus();
  });

  const removeNote = () => exclusive(async () => {
    if (savingRef.current) await savingRef.current;
    const { id } = docRef.current;
    if (id) {
      try {
        await api(`/${id}`, { method: 'DELETE' });
      } catch (err) {
        if (err.code !== 404) throw err; // already gone is fine
      }
      setNotes((list) => (list || []).filter((n) => n.id !== id));
    }
    show({ ...BLANK }, '');
  });

  // The note changed elsewhere: keep this text by saving it as a new note.
  const saveAsCopy = () => exclusive(async () => {
    if (savingRef.current) await savingRef.current;
    docRef.current = { ...BLANK };
    setOpenId(null);
    if (await save()) await load();
  });

  const onType = (e) => {
    textRef.current = e.target.value;
    setText(e.target.value);
    setStatus(isDirty() ? 'modified' : 'saved');
    setConfirming(false);
  };

  const name = (user?.displayName || 'user').toLowerCase().replace(/\s+/g, '');

  return (
    <Flex
      direction="column"
      bg={BG}
      color={INK}
      fontFamily={MONO}
      fontSize={{ base: '16px', md: '14px' }}
      lineHeight="1.6"
      h="calc(100vh - 48px)"
      sx={{ '@supports (height: 100dvh)': { height: 'calc(100dvh - 48px)' } }}
      mt={-4}
      mb={-12}
      position="relative"
    >
      <Flex px={4} py={2} gap={4} borderBottom={`1px solid ${LINE}`}>
        <Box as="h1" flex="1" minW={0} isTruncated style={{ fontFamily: MONO, color: INK }}>
          <Box as="span" color={GREEN}>{name}@notebook</Box>:~$
        </Box>
        <Cmd onClick={newNote}>[new]</Cmd>
        {confirming ? (
          <Box color={RED}>
            rm?{' '}
            <Cmd color={RED} onClick={removeNote} aria-label="Yes, delete this note">[y]</Cmd>{' '}
            <Cmd onClick={() => setConfirming(false)} aria-label="No, keep this note">[n]</Cmd>
          </Box>
        ) : (
          (openId || text) && <Cmd onClick={() => setConfirming(true)} aria-label="Delete this note">[rm]</Cmd>
        )}
      </Flex>

      <Flex flex="1" minH={0} direction={{ base: 'column', md: 'row' }}>
        <Box
          as="nav"
          aria-label="Notes"
          w={{ base: '100%', md: '240px' }}
          maxH={{ base: '28%', md: 'none' }}
          flexShrink={0}
          overflowY="auto"
          py={2}
          borderRight={{ md: `1px solid ${LINE}` }}
          borderBottom={{ base: `1px solid ${LINE}`, md: 'none' }}
        >
          {notes === null && !error && <Box px={4} color={DIM}>loading...</Box>}
          {notes?.length === 0 && <Box px={4} color={DIM}>no notes yet</Box>}
          {notes?.map((note) => {
            const active = note.id === openId;
            return (
              <Cmd
                key={note.id}
                onClick={() => openNote(note.id)}
                aria-current={active ? 'true' : undefined}
                display="block"
                w="100%"
                px={4}
                textAlign="left"
                isTruncated
                color={active ? GREEN : DIM}
                _focusVisible={{ outline: `1px solid ${GREEN}`, outlineOffset: '-1px' }}
              >
                {active ? '> ' : '\u00a0\u00a0'}{note.title || '(empty)'}
              </Cmd>
            );
          })}
        </Box>

        <chakra.textarea
          ref={editorRef}
          aria-label="Note"
          value={text}
          onChange={onType}
          onBlur={() => { if (!error) save(); }}
          placeholder="type a note. the first line is its name."
          autoFocus
          spellCheck={false}
          maxLength={200000}
          flex="1"
          minH={0}
          minW={0}
          p={4}
          bg="transparent"
          color={INK}
          border="0"
          outline="none"
          resize="none"
          sx={{ caretColor: GREEN }}
          _placeholder={{ color: DIM }}
        />
      </Flex>

      <Flex px={4} py={1} gap={4} color={DIM} borderTop={`1px solid ${LINE}`} justify="space-between">
        <Box role="status" minW={0} color={error ? RED : DIM}>
          {error ? (
            <>
              {error.code === 401 ? 'session expired' : error.message.toLowerCase()}{' '}
              {error.code === 401 && (
                // A new tab, so unsaved text here survives logging back in.
                <chakra.a href="/login" target="_blank" rel="noreferrer" color={INK} textDecoration="underline">
                  [log in]
                </chakra.a>
              )}{' '}
              {error.code === 409 || (error.code === 404 && isDirty())
                ? <Cmd color={INK} onClick={saveAsCopy}>[save as copy]</Cmd>
                : <Cmd color={INK} onClick={() => (isDirty() ? save() : load())}>[retry]</Cmd>}
            </>
          ) : status}
        </Box>
        <Box flexShrink={0}>{text ? text.split('\n').length : 0}L {text.length}C</Box>
      </Flex>
    </Flex>
  );
}
